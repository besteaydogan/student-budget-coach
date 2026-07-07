from datetime import UTC, date, datetime
from decimal import Decimal

from app.schemas.common import DeleteResponse
from app.schemas.income import IncomeCreate, IncomeListResponse, IncomeResponse
from app.schemas.income import IncomeUpdate


def _sample_income() -> IncomeResponse:
    now = datetime.now(UTC)
    return IncomeResponse(
        id="placeholder-income-id",
        amount=Decimal("2500.00"),
        source="scholarship",
        income_date=date(2026, 7, 1),
        note="Monthly scholarship",
        created_at=now,
        updated_at=now,
    )


def list_incomes() -> IncomeListResponse:
    item = _sample_income()
    return IncomeListResponse(items=[item], total_amount=item.amount)


def create_income(payload: IncomeCreate) -> IncomeResponse:
    now = datetime.now(UTC)
    return IncomeResponse(
        id="placeholder-income-id",
        amount=payload.amount,
        source=payload.source,
        income_date=payload.income_date,
        note=payload.note,
        created_at=now,
        updated_at=now,
    )


def update_income(income_id: str, payload: IncomeUpdate) -> IncomeResponse:
    income = _sample_income().model_copy(update={"id": income_id})
    return income.model_copy(update=payload.model_dump(exclude_none=True))


def delete_income(income_id: str) -> DeleteResponse:
    return DeleteResponse(deleted=True, id=income_id)
