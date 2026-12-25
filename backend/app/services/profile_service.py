from datetime import UTC, datetime
from decimal import Decimal
from uuid import UUID

from app.schemas.common import Currency
from app.schemas.profile import ProfileResponse, ProfileUpdate

PLACEHOLDER_ID = UUID("00000000-0000-4000-8000-000000000004")


def get_current_profile() -> ProfileResponse:
    now = datetime.now(UTC)
    return ProfileResponse(
        id=PLACEHOLDER_ID,
        user_id=PLACEHOLDER_ID,
        full_name="Student User",
        school_name="Example University",
        currency=Currency.TRY,
        monthly_budget_target=Decimal("7500.00"),
        created_at=now,
        updated_at=now,
    )


def update_current_profile(payload: ProfileUpdate) -> ProfileResponse:
    profile = get_current_profile()
    return profile.model_copy(update=payload.model_dump(exclude_unset=True))
