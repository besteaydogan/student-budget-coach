from decimal import Decimal
from uuid import UUID

from app.core.database import DictConnection
from app.core.dates import current_month, month_start, shift_month
from app.schemas.insight import (
    CategorySpendingItem,
    MonthlyTrendItem,
    MonthlyTrendResponse,
    SpendingByCategoryResponse,
    SpendingInsightsResponse,
)
from app.services.budget_service import CENTS, get_budget
from app.services.insight_rules import build_insights


def get_spending_by_category(
    db: DictConnection, user_id: UUID, month: str | None = None
) -> SpendingByCategoryResponse:
    month = month or current_month()
    rows = db.execute(
        "select c.slug as category, sum(e.amount) as total_amount,"
        " count(*) as transaction_count"
        " from public.expenses e join public.categories c on c.id = e.category_id"
        " where e.user_id = %(user_id)s and e.expense_date >= %(start)s::date"
        " and e.expense_date < %(start)s::date + interval '1 month'"
        " group by c.slug order by total_amount desc, c.slug",
        {"user_id": user_id, "start": month_start(month)},
    ).fetchall()
    total = sum((row["total_amount"] for row in rows), Decimal(0))
    return SpendingByCategoryResponse(
        month=month,
        total_expense=total,
        categories=[
            CategorySpendingItem(
                **row,
                percent_of_total=(row["total_amount"] / total * 100).quantize(CENTS),
            )
            for row in rows
        ],
    )


def get_monthly_trend(
    db: DictConnection, user_id: UUID, months: int = 6
) -> MonthlyTrendResponse:
    last = current_month()
    rows = db.execute(
        "select to_char(m.start, 'YYYY-MM') as month,"
        " (select coalesce(sum(i.amount), 0) from public.incomes i"
        "  where i.user_id = %(user_id)s and i.income_date >= m.start"
        "  and i.income_date < m.start + interval '1 month') as total_income,"
        " (select coalesce(sum(e.amount), 0) from public.expenses e"
        "  where e.user_id = %(user_id)s and e.expense_date >= m.start"
        "  and e.expense_date < m.start + interval '1 month') as total_expense"
        " from generate_series(%(first)s::timestamp, %(last)s::timestamp,"
        "  interval '1 month') as m(start)"
        " order by m.start",
        {
            "user_id": user_id,
            "first": month_start(shift_month(last, 1 - months)),
            "last": month_start(last),
        },
    ).fetchall()
    return MonthlyTrendResponse(
        months=months,
        items=[
            MonthlyTrendItem(
                **row, net_balance=row["total_income"] - row["total_expense"]
            )
            for row in rows
        ],
    )


def get_spending_insights(
    db: DictConnection, user_id: UUID, month: str | None = None
) -> SpendingInsightsResponse:
    month = month or current_month()
    previous = get_budget(db, user_id, shift_month(month, -1))
    return SpendingInsightsResponse(
        month=month,
        insights=build_insights(
            categories=get_spending_by_category(db, user_id, month).categories,
            budget=get_budget(db, user_id, month),
            previous_expense=previous.spent_amount,
        ),
    )
