from decimal import Decimal
from uuid import UUID

from app.core.database import DictConnection
from app.core.dates import current_month, month_start
from app.schemas.budget import BudgetUsage
from app.schemas.dashboard import DashboardSummaryResponse, RecentTransaction
from app.services.budget_service import get_budget

RECENT_LIMIT = 5


def get_dashboard_summary(
    db: DictConnection, user_id: UUID, month: str | None = None
) -> DashboardSummaryResponse:
    month = month or current_month()
    budget = get_budget(db, user_id, month)
    total_income = _total_income(db, user_id, month)
    return DashboardSummaryResponse(
        month=month,
        total_income=total_income,
        total_expense=budget.spent_amount,
        net_balance=total_income - budget.spent_amount,
        budget=BudgetUsage.model_validate(budget, from_attributes=True),
        recent_transactions=_recent_transactions(db, user_id, month),
    )


def _total_income(db: DictConnection, user_id: UUID, month: str) -> Decimal:
    row = db.execute(
        "select coalesce(sum(amount), 0) as total from public.incomes"
        " where user_id = %(user_id)s and income_date >= %(start)s::date"
        " and income_date < %(start)s::date + interval '1 month'",
        {"user_id": user_id, "start": month_start(month)},
    ).fetchone()
    assert row is not None
    return row["total"]


def _recent_transactions(
    db: DictConnection, user_id: UUID, month: str
) -> list[RecentTransaction]:
    rows = db.execute(
        "select t.id, t.type, t.amount, t.transaction_date, t.note,"
        " case when t.type = 'expense' then c.slug end as category,"
        " case when t.type = 'income' then c.slug end as source"
        " from ("
        "  select id, category_type as type, category_id, amount,"
        "   expense_date as transaction_date, note, created_at"
        "  from public.expenses where user_id = %(user_id)s"
        "  union all"
        "  select id, category_type, category_id, amount, income_date, note, created_at"
        "  from public.incomes where user_id = %(user_id)s"
        " ) t join public.categories c on c.id = t.category_id"
        " where t.transaction_date >= %(start)s::date"
        " and t.transaction_date < %(start)s::date + interval '1 month'"
        " order by t.transaction_date desc, t.created_at desc, t.id"
        " limit %(limit)s",
        {"user_id": user_id, "start": month_start(month), "limit": RECENT_LIMIT},
    ).fetchall()
    return [RecentTransaction.model_validate(row) for row in rows]
