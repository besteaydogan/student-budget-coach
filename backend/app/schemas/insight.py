from decimal import Decimal

from pydantic import BaseModel


class CategorySpendingItem(BaseModel):
    category: str
    total_amount: Decimal
    transaction_count: int
    percent_of_total: Decimal


class SpendingByCategoryResponse(BaseModel):
    month: str
    total_expense: Decimal
    categories: list[CategorySpendingItem]


class MonthlyTrendItem(BaseModel):
    month: str
    total_income: Decimal
    total_expense: Decimal
    net_balance: Decimal


class MonthlyTrendResponse(BaseModel):
    months: int
    items: list[MonthlyTrendItem]


class SpendingInsightItem(BaseModel):
    type: str
    severity: str
    title: str
    message: str
    category: str | None = None
    amount: Decimal | None = None


class SpendingInsightsResponse(BaseModel):
    month: str
    insights: list[SpendingInsightItem]
