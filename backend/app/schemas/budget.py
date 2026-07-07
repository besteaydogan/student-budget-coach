from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field


class BudgetUpsert(BaseModel):
    month: str | None = None
    target_amount: Decimal = Field(ge=0)


class BudgetResponse(BaseModel):
    id: str
    month: str
    target_amount: Decimal
    spent_amount: Decimal
    remaining_amount: Decimal
    usage_percent: Decimal
    created_at: datetime | None = None
    updated_at: datetime
