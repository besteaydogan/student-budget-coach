from datetime import UTC, datetime
from decimal import Decimal

from app.schemas.profile import ProfileResponse, ProfileUpdate


def get_current_profile() -> ProfileResponse:
    now = datetime.now(UTC)
    return ProfileResponse(
        id="placeholder-user-id",
        user_id="placeholder-user-id",
        full_name="Student User",
        school_name="Example University",
        currency="TRY",
        monthly_budget_target=Decimal("7500.00"),
        created_at=now,
        updated_at=now,
    )


def update_current_profile(payload: ProfileUpdate) -> ProfileResponse:
    profile = get_current_profile()
    return profile.model_copy(update=payload.model_dump(exclude_none=True))
