from fastapi import APIRouter

from app.core.auth import CurrentUserId
from app.core.database import UserDb
from app.schemas.budget import BudgetResponse, BudgetUpsert
from app.schemas.common import YearMonth
from app.services.budget_service import get_budget, save_budget

router = APIRouter()


@router.get("/current", response_model=BudgetResponse)
def read_current_budget(
    db: UserDb, user_id: CurrentUserId, month: YearMonth | None = None
) -> BudgetResponse:
    return get_budget(db, user_id, month)


@router.put("/current", response_model=BudgetResponse)
def save_current_budget(
    db: UserDb, user_id: CurrentUserId, payload: BudgetUpsert
) -> BudgetResponse:
    return save_budget(db, user_id, payload)
