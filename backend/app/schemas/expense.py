from datetime import date, datetime
from typing import ClassVar
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import (
    AmountInput,
    ExpenseCategory,
    JsonDecimal,
    Note,
    PatchModel,
    RequestModel,
)


class ExpenseCreate(RequestModel):
    amount: AmountInput
    category: ExpenseCategory
    expense_date: date
    note: Note | None = None


class ExpenseUpdate(PatchModel):
    required_when_sent: ClassVar[frozenset[str]] = frozenset(
        {"amount", "category", "expense_date"}
    )

    amount: AmountInput | None = None
    category: ExpenseCategory | None = None
    expense_date: date | None = None
    note: Note | None = None


class ExpenseResponse(BaseModel):
    id: UUID
    amount: JsonDecimal
    category: ExpenseCategory
    expense_date: date
    note: str | None
    created_at: datetime
    updated_at: datetime


class ExpenseListResponse(BaseModel):
    items: list[ExpenseResponse]
    total_amount: JsonDecimal
