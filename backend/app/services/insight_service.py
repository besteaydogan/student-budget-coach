from decimal import Decimal

from app.schemas.insight import (
    CategorySpendingItem,
    MonthlyTrendItem,
    MonthlyTrendResponse,
    SpendingByCategoryResponse,
    SpendingInsightItem,
    SpendingInsightsResponse,
)


def get_spending_by_category() -> SpendingByCategoryResponse:
    return SpendingByCategoryResponse(
        month="2026-07",
        total_expense=Decimal("3120.50"),
        categories=[
            CategorySpendingItem(
                category="food",
                total_amount=Decimal("980.50"),
                transaction_count=12,
                percent_of_total=Decimal("31.42"),
            )
        ],
    )


def get_monthly_trend() -> MonthlyTrendResponse:
    return MonthlyTrendResponse(
        months=6,
        items=[
            MonthlyTrendItem(
                month="2026-07",
                total_income=Decimal("6500.00"),
                total_expense=Decimal("3120.50"),
                net_balance=Decimal("3379.50"),
            )
        ],
    )


def get_spending_insights() -> SpendingInsightsResponse:
    return SpendingInsightsResponse(
        month="2026-07",
        insights=[
            SpendingInsightItem(
                type="top_category",
                severity="info",
                title="Highest spending category",
                message="Food is your highest spending category this month.",
                category="food",
                amount=Decimal("980.50"),
            )
        ],
    )
