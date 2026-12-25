from uuid import UUID, uuid4

import psycopg
from fastapi.testclient import TestClient

from app.core.dates import current_month, shift_month
from tests.conftest import EARLY_USER_ID, as_user, set_budget, sign_up

PROFILE = "/api/v1/profile"


def test_first_request_returns_the_sign_up_name(
    client: TestClient, database_url: str
) -> None:
    with psycopg.connect(database_url) as conn:
        user_id = sign_up(conn, "ayse@example.com", full_name="Ayse Yilmaz")

    profile = client.get(PROFILE, headers=as_user(user_id)).json()

    assert profile["id"] == profile["user_id"] == str(user_id)
    assert profile["full_name"] == "Ayse Yilmaz"
    assert profile["school_name"] is None
    assert profile["currency"] == "TRY"
    assert profile["monthly_budget_target"] == 0


def test_account_from_before_the_migrations_works(client: TestClient) -> None:
    profile = client.get(PROFILE, headers=as_user(EARLY_USER_ID)).json()

    assert profile["full_name"] == "early"


def test_update_is_saved(client: TestClient) -> None:
    before = client.get(PROFILE).json()

    updated = client.patch(
        PROFILE, json={"full_name": " Ada Y. ", "school_name": "ITU"}
    ).json()

    assert updated["full_name"] == "Ada Y."
    assert updated["school_name"] == "ITU"
    assert updated["created_at"] == before["created_at"]
    assert client.get(PROFILE).json() == updated


def test_school_can_be_cleared_without_touching_the_name(client: TestClient) -> None:
    client.patch(PROFILE, json={"full_name": "Ada", "school_name": "ITU"})

    updated = client.patch(PROFILE, json={"school_name": None}).json()

    assert (updated["full_name"], updated["school_name"]) == ("Ada", None)


def test_empty_update_changes_nothing(client: TestClient) -> None:
    before = client.get(PROFILE).json()

    assert client.patch(PROFILE, json={}).json() == before


def test_target_comes_from_the_current_month(client: TestClient) -> None:
    month = current_month()
    set_budget(client, 5000, month)
    set_budget(client, 9000, shift_month(month, 1))

    assert client.get(PROFILE).json()["monthly_budget_target"] == 5000


def test_update_does_not_touch_other_users(
    client: TestClient, users: tuple[UUID, UUID]
) -> None:
    client.patch(PROFILE, json={"full_name": "Changed"})

    assert client.get(PROFILE, headers=as_user(users[1])).json()["full_name"] == "can"


def test_deleted_account_is_401(client: TestClient) -> None:
    gone = as_user(uuid4())

    assert client.get(PROFILE, headers=gone).status_code == 401
    assert client.patch(PROFILE, json={}, headers=gone).status_code == 401
