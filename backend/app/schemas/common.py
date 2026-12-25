from decimal import Decimal
from enum import StrEnum
from typing import Annotated, ClassVar, Self
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    PlainSerializer,
    StringConstraints,
    model_validator,
)


class ExpenseCategory(StrEnum):
    FOOD = "food"
    TRANSPORT = "transport"
    SOCIAL = "social"
    BILLS = "bills"
    EDUCATION = "education"
    RENT = "rent"
    GROCERIES = "groceries"
    OTHER = "other"


class IncomeSource(StrEnum):
    ALLOWANCE = "allowance"
    SCHOLARSHIP = "scholarship"
    PART_TIME_JOB = "part_time_job"
    FREELANCE = "freelance"
    FAMILY_SUPPORT = "family_support"
    OTHER = "other"


class Currency(StrEnum):
    TRY = "TRY"


# Decimal in Python, a plain number in JSON. Pydantic would send a string.
JsonDecimal = Annotated[
    Decimal, PlainSerializer(float, return_type=float, when_used="json")
]
AmountInput = Annotated[Decimal, Field(gt=0, max_digits=12, decimal_places=2)]
BudgetAmountInput = Annotated[Decimal, Field(ge=0, max_digits=12, decimal_places=2)]
YearMonth = Annotated[
    str,
    StringConstraints(pattern=r"^[1-9]\d{3}-(0[1-9]|1[0-2])$"),
    Field(examples=["2026-07"]),
]
Note = Annotated[str, StringConstraints(strip_whitespace=True, max_length=280)]


class RequestModel(BaseModel):
    """Rejects unknown fields instead of silently ignoring them."""

    model_config = ConfigDict(extra="forbid")


class PatchModel(RequestModel):
    """Partial update: omitted fields stay as they are.

    Fields in `required_when_sent` may be omitted but not set to null.
    """

    required_when_sent: ClassVar[frozenset[str]] = frozenset()

    @model_validator(mode="after")
    def reject_null_for_required_fields(self) -> Self:
        for name in sorted(self.model_fields_set & self.required_when_sent):
            if getattr(self, name) is None:
                raise ValueError(f"{name} cannot be null")
        return self


class HealthResponse(BaseModel):
    status: str
    service: str


class DeleteResponse(BaseModel):
    deleted: bool
    id: UUID
