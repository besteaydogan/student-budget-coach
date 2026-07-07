from fastapi import APIRouter

from app.schemas.profile import ProfileResponse, ProfileUpdate
from app.services.profile_service import get_current_profile, update_current_profile

router = APIRouter()


@router.get("", response_model=ProfileResponse)
def read_profile() -> ProfileResponse:
    return get_current_profile()


@router.patch("", response_model=ProfileResponse)
def update_profile(payload: ProfileUpdate) -> ProfileResponse:
    return update_current_profile(payload)
