from datetime import date
from decimal import Decimal
from uuid import UUID

from app.core.dates import current_month
from app.schemas.budget import BudgetUsage
from app.schemas.common import ExpenseCategory
from app.schemas.dashboard import (
    DashboardSummaryResponse,
    RecentTransaction,
)


def get_dashboard_summary(month: str | None = None) -> DashboardSummaryResponse:
    return DashboardSummaryResponse(
        month=month or current_month(),
        total_income=Decimal("6500.00"),
        total_expense=Decimal("3120.50"),
        net_balance=Decimal("3379.50"),
        budget=BudgetUsage(
            target_amount=Decimal("7500.00"),
            spent_amount=Decimal("3120.50"),
            remaining_amount=Decimal("4379.50"),
            usage_percent=Decimal("41.61"),
        ),
        recent_transactions=[
            RecentTransaction(
                id=UUID("00000000-0000-4000-8000-000000000001"),
                type="expense",
                amount=Decimal("120.50"),
                category=ExpenseCategory.FOOD,
                source=None,
                transaction_date=date(2026, 7, 6),
                note="Lunch",
            )
        ],
    )
