from datetime import date
from decimal import Decimal

from app.schemas.dashboard import (
    DashboardBudget,
    DashboardSummaryResponse,
    RecentTransaction,
)


def get_dashboard_summary() -> DashboardSummaryResponse:
    return DashboardSummaryResponse(
        month="2026-07",
        total_income=Decimal("6500.00"),
        total_expense=Decimal("3120.50"),
        net_balance=Decimal("3379.50"),
        budget=DashboardBudget(
            target_amount=Decimal("7500.00"),
            spent_amount=Decimal("3120.50"),
            remaining_amount=Decimal("4379.50"),
            usage_percent=Decimal("41.61"),
        ),
        recent_transactions=[
            RecentTransaction(
                id="placeholder-expense-id",
                type="expense",
                amount=Decimal("120.50"),
                category="food",
                transaction_date=date(2026, 7, 6),
                note="Lunch",
            )
        ],
    )
