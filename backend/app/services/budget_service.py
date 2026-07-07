from datetime import UTC, datetime
from decimal import Decimal

from app.schemas.budget import BudgetResponse, BudgetUpsert


def get_current_budget() -> BudgetResponse:
    return BudgetResponse(
        id="placeholder-budget-id",
        month="2026-07",
        target_amount=Decimal("7500.00"),
        spent_amount=Decimal("3120.50"),
        remaining_amount=Decimal("4379.50"),
        usage_percent=Decimal("41.61"),
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )


def upsert_current_budget(payload: BudgetUpsert) -> BudgetResponse:
    budget = get_current_budget()
    return budget.model_copy(
        update={
            "month": payload.month or budget.month,
            "target_amount": payload.target_amount,
            "updated_at": datetime.now(UTC),
        }
    )
