from decimal import Decimal
from uuid import UUID

from app.core.database import DictConnection
from app.core.dates import month_start
from app.schemas.common import DeleteResponse, ExpenseCategory
from app.schemas.expense import (
    ExpenseCreate,
    ExpenseListResponse,
    ExpenseResponse,
    ExpenseUpdate,
)
from app.services import transactions
from app.services.transactions import TransactionTable

EXPENSES = TransactionTable(
    name="expenses",
    category_type="expense",
    category_field="category",
    date_field="expense_date",
)


def list_expenses(
    db: DictConnection,
    user_id: UUID,
    month: str | None = None,
    category: ExpenseCategory | None = None,
) -> ExpenseListResponse:
    rows = transactions.list_transactions(
        db, EXPENSES, user_id, month_start(month) if month else None, category
    )
    return ExpenseListResponse(
        items=[ExpenseResponse.model_validate(row) for row in rows],
        total_amount=sum((row["amount"] for row in rows), Decimal(0)),
    )


def create_expense(
    db: DictConnection, user_id: UUID, payload: ExpenseCreate
) -> ExpenseResponse:
    row = transactions.create_transaction(db, EXPENSES, user_id, payload.model_dump())
    return ExpenseResponse.model_validate(row)


def update_expense(
    db: DictConnection, user_id: UUID, expense_id: UUID, payload: ExpenseUpdate
) -> ExpenseResponse:
    row = transactions.update_transaction(
        db, EXPENSES, user_id, expense_id, payload.model_dump(exclude_unset=True)
    )
    return ExpenseResponse.model_validate(row)


def delete_expense(
    db: DictConnection, user_id: UUID, expense_id: UUID
) -> DeleteResponse:
    transactions.delete_transaction(db, EXPENSES, user_id, expense_id)
    return DeleteResponse(deleted=True, id=expense_id)
