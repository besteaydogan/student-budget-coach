from datetime import datetime
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import (
    BudgetAmountInput,
    JsonDecimal,
    RequestModel,
    YearMonth,
)


class BudgetUpsert(RequestModel):
    month: YearMonth | None = None
    target_amount: BudgetAmountInput


class BudgetUsage(BaseModel):
    target_amount: JsonDecimal
    spent_amount: JsonDecimal
    remaining_amount: JsonDecimal
    usage_percent: JsonDecimal


class BudgetResponse(BudgetUsage):
    """`id` and timestamps are null when no target is set for the month."""

    id: UUID | None
    month: YearMonth
    created_at: datetime | None
    updated_at: datetime | None
