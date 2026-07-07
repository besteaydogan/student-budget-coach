from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel


class ProfileUpdate(BaseModel):
    full_name: str | None = None
    school_name: str | None = None
    currency: str | None = None


class ProfileResponse(BaseModel):
    id: str
    user_id: str
    full_name: str
    school_name: str | None = None
    currency: str
    monthly_budget_target: Decimal
    created_at: datetime
    updated_at: datetime
