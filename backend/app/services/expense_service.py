from datetime import UTC, date, datetime
from decimal import Decimal

from app.schemas.common import DeleteResponse
from app.schemas.expense import ExpenseCreate, ExpenseListResponse, ExpenseResponse
from app.schemas.expense import ExpenseUpdate


def _sample_expense() -> ExpenseResponse:
    now = datetime.now(UTC)
    return ExpenseResponse(
        id="placeholder-expense-id",
        amount=Decimal("120.50"),
        category="food",
        expense_date=date(2026, 7, 6),
        note="Lunch",
        created_at=now,
        updated_at=now,
    )


def list_expenses() -> ExpenseListResponse:
    item = _sample_expense()
    return ExpenseListResponse(items=[item], total_amount=item.amount)


def create_expense(payload: ExpenseCreate) -> ExpenseResponse:
    now = datetime.now(UTC)
    return ExpenseResponse(
        id="placeholder-expense-id",
        amount=payload.amount,
        category=payload.category,
        expense_date=payload.expense_date,
        note=payload.note,
        created_at=now,
        updated_at=now,
    )


def update_expense(expense_id: str, payload: ExpenseUpdate) -> ExpenseResponse:
    expense = _sample_expense().model_copy(update={"id": expense_id})
    return expense.model_copy(update=payload.model_dump(exclude_none=True))


def delete_expense(expense_id: str) -> DeleteResponse:
    return DeleteResponse(deleted=True, id=expense_id)
