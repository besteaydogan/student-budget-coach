from uuid import UUID

from fastapi import APIRouter

from app.core.auth import CurrentUserId
from app.core.database import UserDb
from app.schemas.common import DeleteResponse, ExpenseCategory, YearMonth
from app.schemas.expense import (
    ExpenseCreate,
    ExpenseListResponse,
    ExpenseResponse,
    ExpenseUpdate,
)
from app.services.expense_service import (
    create_expense,
    delete_expense,
    list_expenses,
    update_expense,
)

router = APIRouter()

NOT_FOUND = {404: {"description": "No such expense for this user"}}


@router.get("", response_model=ExpenseListResponse)
def read_expenses(
    db: UserDb,
    user_id: CurrentUserId,
    month: YearMonth | None = None,
    category: ExpenseCategory | None = None,
) -> ExpenseListResponse:
    return list_expenses(db, user_id, month, category)


@router.post("", response_model=ExpenseResponse)
def add_expense(
    db: UserDb, user_id: CurrentUserId, payload: ExpenseCreate
) -> ExpenseResponse:
    return create_expense(db, user_id, payload)


@router.patch("/{expense_id}", response_model=ExpenseResponse, responses=NOT_FOUND)
def edit_expense(
    db: UserDb, user_id: CurrentUserId, expense_id: UUID, payload: ExpenseUpdate
) -> ExpenseResponse:
    return update_expense(db, user_id, expense_id, payload)


@router.delete("/{expense_id}", response_model=DeleteResponse, responses=NOT_FOUND)
def remove_expense(
    db: UserDb, user_id: CurrentUserId, expense_id: UUID
) -> DeleteResponse:
    return delete_expense(db, user_id, expense_id)
