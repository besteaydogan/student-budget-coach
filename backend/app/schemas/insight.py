from typing import Literal

from pydantic import BaseModel

from app.schemas.common import ExpenseCategory, JsonDecimal, YearMonth


class CategorySpendingItem(BaseModel):
    category: ExpenseCategory
    total_amount: JsonDecimal
    transaction_count: int
    percent_of_total: JsonDecimal


class SpendingByCategoryResponse(BaseModel):
    month: YearMonth
    total_expense: JsonDecimal
    categories: list[CategorySpendingItem]


class MonthlyTrendItem(BaseModel):
    month: YearMonth
    total_income: JsonDecimal
    total_expense: JsonDecimal
    net_balance: JsonDecimal


class MonthlyTrendResponse(BaseModel):
    months: int
    items: list[MonthlyTrendItem]


class SpendingInsightItem(BaseModel):
    type: str
    severity: Literal["info", "warning", "success", "danger"]
    title: str
    message: str
    category: ExpenseCategory | None
    amount: JsonDecimal | None


class SpendingInsightsResponse(BaseModel):
    month: YearMonth
    insights: list[SpendingInsightItem]
