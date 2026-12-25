from decimal import Decimal
from uuid import UUID

from app.core.database import DictConnection
from app.core.dates import month_start
from app.schemas.common import DeleteResponse, IncomeSource
from app.schemas.income import (
    IncomeCreate,
    IncomeListResponse,
    IncomeResponse,
    IncomeUpdate,
)
from app.services import transactions
from app.services.transactions import TransactionTable

INCOMES = TransactionTable(
    name="incomes",
    category_type="income",
    category_field="source",
    date_field="income_date",
)


def list_incomes(
    db: DictConnection,
    user_id: UUID,
    month: str | None = None,
    source: IncomeSource | None = None,
) -> IncomeListResponse:
    rows = transactions.list_transactions(
        db, INCOMES, user_id, month_start(month) if month else None, source
    )
    return IncomeListResponse(
        items=[IncomeResponse.model_validate(row) for row in rows],
        total_amount=sum((row["amount"] for row in rows), Decimal(0)),
    )


def create_income(
    db: DictConnection, user_id: UUID, payload: IncomeCreate
) -> IncomeResponse:
    row = transactions.create_transaction(db, INCOMES, user_id, payload.model_dump())
    return IncomeResponse.model_validate(row)


def update_income(
    db: DictConnection, user_id: UUID, income_id: UUID, payload: IncomeUpdate
) -> IncomeResponse:
    row = transactions.update_transaction(
        db, INCOMES, user_id, income_id, payload.model_dump(exclude_unset=True)
    )
    return IncomeResponse.model_validate(row)


def delete_income(db: DictConnection, user_id: UUID, income_id: UUID) -> DeleteResponse:
    transactions.delete_transaction(db, INCOMES, user_id, income_id)
    return DeleteResponse(deleted=True, id=income_id)
