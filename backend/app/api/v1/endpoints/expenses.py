from fastapi import APIRouter

from app.schemas.common import DeleteResponse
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
def read_expenses() -> ExpenseListResponse:
    return list_expenses()


@router.post("", response_model=ExpenseResponse)
def add_expense(payload: ExpenseCreate) -> ExpenseResponse:
    return create_expense(payload)


@router.patch("/{expense_id}", response_model=ExpenseResponse)
def edit_expense(expense_id: str, payload: ExpenseUpdate) -> ExpenseResponse:
    return update_expense(expense_id, payload)


@router.delete("/{expense_id}", response_model=DeleteResponse)
def remove_expense(expense_id: str) -> DeleteResponse:
    return delete_expense(expense_id)
