from fastapi import APIRouter

from app.schemas.common import YearMonth
from app.schemas.dashboard import DashboardSummaryResponse
from app.services.dashboard_service import get_dashboard_summary

router = APIRouter()


@router.get("/summary", response_model=DashboardSummaryResponse)
def read_dashboard_summary(month: YearMonth | None = None) -> DashboardSummaryResponse:
    return get_dashboard_summary(month)
