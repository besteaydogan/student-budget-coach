from datetime import UTC, date, datetime
from decimal import Decimal
from uuid import UUID

from app.schemas.common import DeleteResponse, ExpenseCategory
from app.schemas.expense import (
    ExpenseCreate,
    ExpenseListResponse,
    ExpenseResponse,
    ExpenseUpdate,
)

PLACEHOLDER_ID = UUID("00000000-0000-4000-8000-000000000001")


def _sample_expense() -> ExpenseResponse:
    now = datetime.now(UTC)
    return ExpenseResponse(
        id=PLACEHOLDER_ID,
        amount=Decimal("120.50"),
        category=ExpenseCategory.FOOD,
        expense_date=date(2026, 7, 6),
        note="Lunch",
        created_at=now,
        updated_at=now,
    )


def list_expenses(
    month: str | None = None, category: ExpenseCategory | None = None
) -> ExpenseListResponse:
    items = [
        item
        for item in [_sample_expense()]
        if month in (None, item.expense_date.strftime("%Y-%m"))
        and category in (None, item.category)
    ]
    return ExpenseListResponse(
        items=items, total_amount=sum((i.amount for i in items), Decimal(0))
    )


def create_expense(payload: ExpenseCreate) -> ExpenseResponse:
    now = datetime.now(UTC)
    return ExpenseResponse(
        id=PLACEHOLDER_ID,
        amount=payload.amount,
        category=payload.category,
        expense_date=payload.expense_date,
        note=payload.note,
        created_at=now,
        updated_at=now,
    )


def update_expense(expense_id: UUID, payload: ExpenseUpdate) -> ExpenseResponse:
    expense = _sample_expense().model_copy(update={"id": expense_id})
    return expense.model_copy(update=payload.model_dump(exclude_unset=True))


def delete_expense(expense_id: UUID) -> DeleteResponse:
    return DeleteResponse(deleted=True, id=expense_id)
