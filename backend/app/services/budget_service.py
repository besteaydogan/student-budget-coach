from decimal import Decimal
from uuid import UUID

from app.core.database import DictConnection, missing_account_is_401
from app.core.dates import current_month, month_start
from app.schemas.budget import BudgetResponse, BudgetUpsert, BudgetUsage

CENTS = Decimal("0.01")


def calculate_usage(target: Decimal, spent: Decimal) -> BudgetUsage:
    """Going over the target makes the remaining amount negative."""
    percent = spent / target * 100 if target else Decimal(0)
    return BudgetUsage(
        target_amount=target,
        spent_amount=spent,
        remaining_amount=target - spent,
        usage_percent=percent.quantize(CENTS),
    )


def get_budget(
    db: DictConnection, user_id: UUID, month: str | None = None
) -> BudgetResponse:
    month = month or current_month()
    row = db.execute(
        "select b.id, coalesce(b.target_amount, 0) as target_amount,"
        " b.created_at, b.updated_at,"
        " (select coalesce(sum(e.amount), 0) from public.expenses e"
        "  where e.user_id = %(user_id)s and e.expense_date >= m.start"
        "  and e.expense_date < m.start + interval '1 month') as spent_amount"
        " from (select %(month)s::date as start) m"
        " left join public.budgets b"
        "  on b.user_id = %(user_id)s and b.period_month = m.start",
        {"user_id": user_id, "month": month_start(month)},
    ).fetchone()
    assert row is not None
    usage = calculate_usage(row["target_amount"], row["spent_amount"])
    return BudgetResponse(
        id=row["id"],
        month=month,
        created_at=row["created_at"],
        updated_at=row["updated_at"],
        **usage.model_dump(),
    )


def save_budget(
    db: DictConnection, user_id: UUID, payload: BudgetUpsert
) -> BudgetResponse:
    month = payload.month or current_month()
    with missing_account_is_401():
        db.execute(
            "insert into public.budgets (user_id, period_month, target_amount)"
            " values (%s, %s, %s)"
            " on conflict (user_id, period_month)"
            " do update set target_amount = excluded.target_amount",
            (user_id, month_start(month), payload.target_amount),
        )
    return get_budget(db, user_id, month)
