from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, Field


class IncomeCreate(BaseModel):
    amount: Decimal = Field(gt=0)
    source: str
    income_date: date
    note: str | None = None


class IncomeUpdate(BaseModel):
    amount: Decimal | None = Field(default=None, gt=0)
    source: str | None = None
    income_date: date | None = None
    note: str | None = None


class IncomeResponse(BaseModel):
    id: str
    amount: Decimal
    source: str
    income_date: date
    note: str | None = None
    created_at: datetime
    updated_at: datetime


class IncomeListResponse(BaseModel):
    items: list[IncomeResponse]
    total_amount: Decimal
