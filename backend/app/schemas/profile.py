from datetime import datetime
from typing import Annotated, ClassVar
from uuid import UUID

from pydantic import BaseModel, StringConstraints

from app.schemas.common import Currency, JsonDecimal, PatchModel

Name = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)
]


class ProfileUpdate(PatchModel):
    required_when_sent: ClassVar[frozenset[str]] = frozenset({"full_name", "currency"})

    full_name: Name | None = None
    school_name: Name | None = None
    currency: Currency | None = None


class ProfileResponse(BaseModel):
    id: UUID
    user_id: UUID
    full_name: str
    school_name: str | None
    currency: Currency
    monthly_budget_target: JsonDecimal
    created_at: datetime
    updated_at: datetime
