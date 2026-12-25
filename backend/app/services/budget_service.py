from datetime import UTC, datetime
from decimal import Decimal
from uuid import UUID

from app.core.dates import current_month
from app.schemas.budget import BudgetResponse, BudgetUpsert


def get_current_budget(month: str | None = None) -> BudgetResponse:
    return BudgetResponse(
        id=UUID("00000000-0000-4000-8000-000000000003"),
        month=month or current_month(),
        target_amount=Decimal("7500.00"),
        spent_amount=Decimal("3120.50"),
        remaining_amount=Decimal("4379.50"),
        usage_percent=Decimal("41.61"),
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )


def upsert_current_budget(payload: BudgetUpsert) -> BudgetResponse:
    budget = get_current_budget(payload.month)
    return budget.model_copy(
        update={
            "target_amount": payload.target_amount,
            "remaining_amount": payload.target_amount - budget.spent_amount,
            "updated_at": datetime.now(UTC),
        }
    )
