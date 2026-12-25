from fastapi import APIRouter

from app.schemas.budget import BudgetResponse, BudgetUpsert
from app.schemas.common import YearMonth
from app.services.budget_service import get_current_budget, upsert_current_budget

router = APIRouter()


@router.get("/current", response_model=BudgetResponse)
def read_current_budget(month: YearMonth | None = None) -> BudgetResponse:
    return get_current_budget(month)


@router.put("/current", response_model=BudgetResponse)
def save_current_budget(payload: BudgetUpsert) -> BudgetResponse:
    return upsert_current_budget(payload)
