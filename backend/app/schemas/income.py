from datetime import date, datetime
from typing import ClassVar
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import (
    AmountInput,
    IncomeSource,
    JsonDecimal,
    Note,
    PatchModel,
    RequestModel,
)


class IncomeCreate(RequestModel):
    amount: AmountInput
    source: IncomeSource
    income_date: date
    note: Note | None = None


class IncomeUpdate(PatchModel):
    required_when_sent: ClassVar[frozenset[str]] = frozenset(
        {"amount", "source", "income_date"}
    )

    amount: AmountInput | None = None
    source: IncomeSource | None = None
    income_date: date | None = None
    note: Note | None = None


class IncomeResponse(BaseModel):
    id: UUID
    amount: JsonDecimal
    source: IncomeSource
    income_date: date
    note: str | None
    created_at: datetime
    updated_at: datetime


class IncomeListResponse(BaseModel):
    items: list[IncomeResponse]
    total_amount: JsonDecimal
