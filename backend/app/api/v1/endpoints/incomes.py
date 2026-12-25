from uuid import UUID

from fastapi import APIRouter

from app.core.auth import CurrentUserId
from app.core.database import UserDb
from app.schemas.common import DeleteResponse, IncomeSource, YearMonth
from app.schemas.income import (
    IncomeCreate,
    IncomeListResponse,
    IncomeResponse,
    IncomeUpdate,
)
from app.services.income_service import (
    create_income,
    delete_income,
    list_incomes,
    update_income,
)

router = APIRouter()

NOT_FOUND = {404: {"description": "No such income for this user"}}


@router.get("", response_model=IncomeListResponse)
def read_incomes(
    db: UserDb,
    user_id: CurrentUserId,
    month: YearMonth | None = None,
    source: IncomeSource | None = None,
) -> IncomeListResponse:
    return list_incomes(db, user_id, month, source)


@router.post("", response_model=IncomeResponse)
def add_income(
    db: UserDb, user_id: CurrentUserId, payload: IncomeCreate
) -> IncomeResponse:
    return create_income(db, user_id, payload)


@router.patch("/{income_id}", response_model=IncomeResponse, responses=NOT_FOUND)
def edit_income(
    db: UserDb, user_id: CurrentUserId, income_id: UUID, payload: IncomeUpdate
) -> IncomeResponse:
    return update_income(db, user_id, income_id, payload)


@router.delete("/{income_id}", response_model=DeleteResponse, responses=NOT_FOUND)
def remove_income(
    db: UserDb, user_id: CurrentUserId, income_id: UUID
) -> DeleteResponse:
    return delete_income(db, user_id, income_id)
