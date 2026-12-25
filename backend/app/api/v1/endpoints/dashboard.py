from fastapi import APIRouter

from app.core.auth import CurrentUserId
from app.core.database import UserDb
from app.schemas.common import YearMonth
from app.schemas.dashboard import DashboardSummaryResponse
from app.services.dashboard_service import get_dashboard_summary

router = APIRouter()


@router.get("/summary", response_model=DashboardSummaryResponse)
def read_dashboard_summary(
    db: UserDb, user_id: CurrentUserId, month: YearMonth | None = None
) -> DashboardSummaryResponse:
    return get_dashboard_summary(db, user_id, month)
