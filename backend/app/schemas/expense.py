from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, Field


class ExpenseCreate(BaseModel):
    amount: Decimal = Field(gt=0)
    category: str
    expense_date: date
    note: str | None = None


class ExpenseUpdate(BaseModel):
    amount: Decimal | None = Field(default=None, gt=0)
    category: str | None = None
    expense_date: date | None = None
    note: str | None = None


class ExpenseResponse(BaseModel):
    id: str
    amount: Decimal
    category: str
    expense_date: date
    note: str | None = None
    created_at: datetime
    updated_at: datetime


class ExpenseListResponse(BaseModel):
    items: list[ExpenseResponse]
    total_amount: Decimal
