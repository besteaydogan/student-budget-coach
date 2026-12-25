from typing import Annotated

from fastapi import APIRouter, Query

from app.core.auth import CurrentUserId
from app.core.database import UserDb
from app.schemas.common import YearMonth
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
def read_spending_by_category(
    db: UserDb, user_id: CurrentUserId, month: YearMonth | None = None
) -> SpendingByCategoryResponse:
    return get_spending_by_category(db, user_id, month)


@router.get("/monthly-trend", response_model=MonthlyTrendResponse)
def read_monthly_trend(
    db: UserDb,
    user_id: CurrentUserId,
    months: Annotated[int, Query(ge=1, le=12)] = 6,
) -> MonthlyTrendResponse:
    return get_monthly_trend(db, user_id, months)


@router.get("/spending", response_model=SpendingInsightsResponse)
def read_spending_insights(
    db: UserDb, user_id: CurrentUserId, month: YearMonth | None = None
) -> SpendingInsightsResponse:
    return get_spending_insights(db, user_id, month)
