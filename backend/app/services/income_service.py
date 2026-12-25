from datetime import UTC, date, datetime
from decimal import Decimal
from uuid import UUID

from app.schemas.common import DeleteResponse, IncomeSource
from app.schemas.income import (
    IncomeCreate,
    IncomeListResponse,
    IncomeResponse,
    IncomeUpdate,
)

PLACEHOLDER_ID = UUID("00000000-0000-4000-8000-000000000002")


def _sample_income() -> IncomeResponse:
    now = datetime.now(UTC)
    return IncomeResponse(
        id=PLACEHOLDER_ID,
        amount=Decimal("2500.00"),
        source=IncomeSource.SCHOLARSHIP,
        income_date=date(2026, 7, 1),
        note="Monthly scholarship",
        created_at=now,
        updated_at=now,
    )


def list_incomes(
    month: str | None = None, source: IncomeSource | None = None
) -> IncomeListResponse:
    items = [
        item
        for item in [_sample_income()]
        if month in (None, item.income_date.strftime("%Y-%m"))
        and source in (None, item.source)
    ]
    return IncomeListResponse(
        items=items, total_amount=sum((i.amount for i in items), Decimal(0))
    )


def create_income(payload: IncomeCreate) -> IncomeResponse:
    now = datetime.now(UTC)
    return IncomeResponse(
        id=PLACEHOLDER_ID,
        amount=payload.amount,
        source=payload.source,
        income_date=payload.income_date,
        note=payload.note,
        created_at=now,
        updated_at=now,
    )


def update_income(income_id: UUID, payload: IncomeUpdate) -> IncomeResponse:
    income = _sample_income().model_copy(update={"id": income_id})
    return income.model_copy(update=payload.model_dump(exclude_unset=True))


def delete_income(income_id: UUID) -> DeleteResponse:
    return DeleteResponse(deleted=True, id=income_id)
