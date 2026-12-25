from decimal import Decimal

from app.core.dates import current_month
from app.schemas.common import ExpenseCategory
from app.schemas.insight import (
    CategorySpendingItem,
    MonthlyTrendItem,
    MonthlyTrendResponse,
    SpendingByCategoryResponse,
    SpendingInsightItem,
    SpendingInsightsResponse,
)


def get_spending_by_category(month: str | None = None) -> SpendingByCategoryResponse:
    return SpendingByCategoryResponse(
        month=month or current_month(),
        total_expense=Decimal("3120.50"),
        categories=[
            CategorySpendingItem(
                category=ExpenseCategory.FOOD,
                total_amount=Decimal("980.50"),
                transaction_count=12,
                percent_of_total=Decimal("31.42"),
            )
        ],
    )


def get_monthly_trend(months: int = 6) -> MonthlyTrendResponse:
    return MonthlyTrendResponse(
        months=months,
        items=[
            MonthlyTrendItem(
                month=current_month(),
                total_income=Decimal("6500.00"),
                total_expense=Decimal("3120.50"),
                net_balance=Decimal("3379.50"),
            )
        ],
    )


def get_spending_insights(month: str | None = None) -> SpendingInsightsResponse:
    return SpendingInsightsResponse(
        month=month or current_month(),
        insights=[
            SpendingInsightItem(
                type="top_category",
                severity="info",
                title="Highest spending category",
                message="Food is your highest spending category this month.",
                category=ExpenseCategory.FOOD,
                amount=Decimal("980.50"),
            )
        ],
    )
