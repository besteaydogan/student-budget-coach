from fastapi import APIRouter

from app.core.auth import CurrentUserId
from app.core.database import UserDb
from app.schemas.profile import ProfileResponse, ProfileUpdate
from app.services.profile_service import get_profile, update_profile

router = APIRouter()


@router.get("", response_model=ProfileResponse)
def read_profile(db: UserDb, user_id: CurrentUserId) -> ProfileResponse:
    return get_profile(db, user_id)


@router.patch("", response_model=ProfileResponse)
def edit_profile(
    db: UserDb, user_id: CurrentUserId, payload: ProfileUpdate
) -> ProfileResponse:
    return update_profile(db, user_id, payload)
