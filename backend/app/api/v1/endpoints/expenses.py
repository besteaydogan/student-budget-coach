from uuid import UUID

from fastapi import APIRouter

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


@router.get("", response_model=ExpenseListResponse)
def read_expenses(
    month: YearMonth | None = None, category: ExpenseCategory | None = None
) -> ExpenseListResponse:
    return list_expenses(month, category)


@router.post("", response_model=ExpenseResponse)
def add_expense(payload: ExpenseCreate) -> ExpenseResponse:
    return create_expense(payload)


@router.patch("/{expense_id}", response_model=ExpenseResponse)
def edit_expense(expense_id: UUID, payload: ExpenseUpdate) -> ExpenseResponse:
    return update_expense(expense_id, payload)


@router.delete("/{expense_id}", response_model=DeleteResponse)
def remove_expense(expense_id: UUID) -> DeleteResponse:
    return delete_expense(expense_id)
