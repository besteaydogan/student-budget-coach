from uuid import UUID

from fastapi import APIRouter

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


@router.get("", response_model=IncomeListResponse)
def read_incomes(
    month: YearMonth | None = None, source: IncomeSource | None = None
) -> IncomeListResponse:
    return list_incomes(month, source)


@router.post("", response_model=IncomeResponse)
def add_income(payload: IncomeCreate) -> IncomeResponse:
    return create_income(payload)


@router.patch("/{income_id}", response_model=IncomeResponse)
def edit_income(income_id: UUID, payload: IncomeUpdate) -> IncomeResponse:
    return update_income(income_id, payload)


@router.delete("/{income_id}", response_model=DeleteResponse)
def remove_income(income_id: UUID) -> DeleteResponse:
    return delete_income(income_id)
