from datetime import date
from decimal import Decimal

from pydantic import BaseModel


class DashboardBudget(BaseModel):
    target_amount: Decimal
    spent_amount: Decimal
    remaining_amount: Decimal
    usage_percent: Decimal


class RecentTransaction(BaseModel):
    id: str
    type: str
    amount: Decimal
    category: str | None = None
    source: str | None = None
    transaction_date: date
    note: str | None = None


class DashboardSummaryResponse(BaseModel):
    month: str
    total_income: Decimal
    total_expense: Decimal
    net_balance: Decimal
    budget: DashboardBudget
    recent_transactions: list[RecentTransaction]
