from datetime import datetime
from uuid import UUID, uuid4
from zoneinfo import ZoneInfo

import pytest
from fastapi.testclient import TestClient

from app.core import dates
from tests.conftest import add_expense, as_user, set_budget

BUDGET = "/api/v1/budgets/current"


def read(client: TestClient, month: str = "2026-12") -> dict:
    return client.get(f"{BUDGET}?month={month}").json()


def test_month_without_a_target(client: TestClient) -> None:
    add_expense(client, amount=50)

    assert read(client) == {
        "id": None,
        "month": "2026-12",
        "target_amount": 0,
        "spent_amount": 50,
        "remaining_amount": -50,
        "usage_percent": 0,
        "created_at": None,
        "updated_at": None,
    }


def test_spent_amount_counts_only_that_month(client: TestClient) -> None:
    set_budget(client, 7500)
    add_expense(client, amount=1000, expense_date="2026-11-30")
    add_expense(client, amount=3000.25, expense_date="2026-12-01")
    add_expense(client, amount=120.25, expense_date="2026-12-31")
    add_expense(client, amount=1000, expense_date="2027-01-01")

    budget = read(client)

    assert budget["target_amount"] == 7500
    assert budget["spent_amount"] == 3120.5
    assert budget["remaining_amount"] == 4379.5
    assert budget["usage_percent"] == 41.61


def test_saving_twice_keeps_one_budget(client: TestClient) -> None:
    first = set_budget(client, 5000)
    second = set_budget(client, 6000)

    assert second["id"] == first["id"]
    assert second["created_at"] == first["created_at"]
    assert second["updated_at"] > first["updated_at"]
    assert read(client) == second
    assert second["target_amount"] == 6000


def test_months_are_independent(client: TestClient) -> None:
    set_budget(client, 5000, "2026-12")
    set_budget(client, 6000, "2027-01")

    assert read(client, "2026-12")["target_amount"] == 5000
    assert read(client, "2027-01")["target_amount"] == 6000


def test_overspending_is_visible(client: TestClient) -> None:
    set_budget(client, 100)
    add_expense(client, amount=150)

    assert read(client)["remaining_amount"] == -50
    assert read(client)["usage_percent"] == 150


def test_target_can_be_zero(client: TestClient) -> None:
    add_expense(client, amount=10)

    assert set_budget(client, 0)["usage_percent"] == 0


def test_other_user_has_their_own_budget(
    client: TestClient, users: tuple[UUID, UUID]
) -> None:
    set_budget(client, 5000)
    add_expense(client)

    other = client.get(f"{BUDGET}?month=2026-12", headers=as_user(users[1])).json()

    assert (other["target_amount"], other["spent_amount"]) == (0, 0)


def test_deleted_account_is_401(client: TestClient) -> None:
    response = client.put(BUDGET, json={"target_amount": 5}, headers=as_user(uuid4()))

    assert response.status_code == 401


def test_default_month_follows_istanbul_time(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    class NewYearInIstanbul(datetime):
        """22:30 UTC on 31 December is already January in Istanbul."""

        @classmethod
        def now(cls, tz: ZoneInfo | None = None) -> datetime:
            utc = datetime(2026, 12, 31, 22, 30, tzinfo=ZoneInfo("UTC"))
            return utc.astimezone(tz)

    monkeypatch.setattr(dates, "datetime", NewYearInIstanbul)

    assert client.get(BUDGET).json()["month"] == "2027-01"
    saved = client.put(BUDGET, json={"target_amount": 5}).json()
    assert saved["month"] == "2027-01"
