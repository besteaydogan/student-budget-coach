from fastapi import APIRouter

from app.schemas.insight import (
    MonthlyTrendResponse,
    SpendingByCategoryResponse,
    SpendingInsightsResponse,
)
from app.services.insight_service import (
    get_monthly_trend,
    get_spending_by_category,
    get_spending_insights,
)

router = APIRouter()


@router.get("/spending-by-category", response_model=SpendingByCategoryResponse)
def read_spending_by_category() -> SpendingByCategoryResponse:
    return get_spending_by_category()


@router.get("/monthly-trend", response_model=MonthlyTrendResponse)
def read_monthly_trend() -> MonthlyTrendResponse:
    return get_monthly_trend()


@router.get("/spending", response_model=SpendingInsightsResponse)
def read_spending_insights() -> SpendingInsightsResponse:
    return get_spending_insights()
