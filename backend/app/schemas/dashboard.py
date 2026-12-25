from datetime import date
from typing import Literal
from uuid import UUID

from pydantic import BaseModel

from app.schemas.budget import BudgetUsage
from app.schemas.common import ExpenseCategory, IncomeSource, JsonDecimal, YearMonth


class RecentTransaction(BaseModel):
    id: UUID
    type: Literal["income", "expense"]
    amount: JsonDecimal
    category: ExpenseCategory | None
    source: IncomeSource | None
    transaction_date: date
    note: str | None


class DashboardSummaryResponse(BaseModel):
    month: YearMonth
    total_income: JsonDecimal
    total_expense: JsonDecimal
    net_balance: JsonDecimal
    budget: BudgetUsage
    recent_transactions: list[RecentTransaction]
