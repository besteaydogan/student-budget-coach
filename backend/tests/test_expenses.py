from uuid import UUID, uuid4

import psycopg
import pytest
from fastapi.testclient import TestClient

from app.schemas.common import ExpenseCategory
from tests.conftest import as_user

EXPENSES = "/api/v1/expenses"


def add(client: TestClient, **changes: object) -> dict:
    payload = {"amount": 120.5, "category": "food", "expense_date": "2026-12-05"}
    response = client.post(EXPENSES, json=payload | changes)
    assert response.status_code == 200, response.text
    return response.json()


def ids(client: TestClient, query: str = "") -> list[str]:
    return [item["id"] for item in client.get(EXPENSES + query).json()["items"]]


def test_new_user_has_no_expenses(client: TestClient) -> None:
    assert client.get(EXPENSES).json() == {"items": [], "total_amount": 0}


def test_created_expense_is_listed(client: TestClient) -> None:
    created = add(client, note="  Lunch ")

    assert created["amount"] == 120.5
    assert created["category"] == "food"
    assert created["expense_date"] == "2026-12-05"
    assert created["note"] == "Lunch"
    assert client.get(EXPENSES).json() == {"items": [created], "total_amount": 120.5}


def test_filters_and_total(client: TestClient) -> None:
    add(client, expense_date="2026-11-30", amount=1)
    first = add(client, expense_date="2026-12-01", amount=0.1)
    last = add(client, expense_date="2026-12-31", amount=0.2, category="rent")
    add(client, expense_date="2027-01-01", amount=1)

    december = client.get(f"{EXPENSES}?month=2026-12").json()
    assert [item["id"] for item in december["items"]] == [last["id"], first["id"]]
    assert december["total_amount"] == 0.3
    assert ids(client, "?month=2026-12&category=rent") == [last["id"]]
    assert ids(client, "?category=social") == []
    assert len(ids(client)) == 4


def test_newest_first(client: TestClient) -> None:
    old = add(client, expense_date="2026-12-01")
    first_today = add(client, expense_date="2026-12-10")
    second_today = add(client, expense_date="2026-12-10")

    assert ids(client) == [second_today["id"], first_today["id"], old["id"]]


def test_update_changes_only_sent_fields(client: TestClient) -> None:
    created = add(client, note="Lunch")

    updated = client.patch(
        f"{EXPENSES}/{created['id']}", json={"amount": 135, "category": "groceries"}
    ).json()

    changed = {"amount": 135, "category": "groceries"}
    assert updated == created | changed | {"updated_at": updated["updated_at"]}
    assert updated["updated_at"] > created["updated_at"]
    assert client.get(EXPENSES).json()["items"] == [updated]


def test_note_and_date_can_be_changed(client: TestClient) -> None:
    created = add(client, note="Lunch")

    updated = client.patch(
        f"{EXPENSES}/{created['id']}", json={"note": None, "expense_date": "2026-11-01"}
    ).json()

    assert updated["note"] is None
    assert updated["expense_date"] == "2026-11-01"


def test_empty_update_changes_nothing(client: TestClient) -> None:
    created = add(client)

    assert client.patch(f"{EXPENSES}/{created['id']}", json={}).json() == created


def test_delete(client: TestClient) -> None:
    created = add(client)
    path = f"{EXPENSES}/{created['id']}"

    assert client.delete(path).json() == {"deleted": True, "id": created["id"]}
    assert ids(client) == []
    assert client.delete(path).status_code == 404


def test_other_user_cannot_reach_the_expense(
    client: TestClient, users: tuple[UUID, UUID]
) -> None:
    created = add(client)
    path, other = f"{EXPENSES}/{created['id']}", as_user(users[1])

    assert client.get(EXPENSES, headers=other).json()["items"] == []
    assert client.patch(path, json={"amount": 1}, headers=other).status_code == 404
    assert client.patch(path, json={}, headers=other).status_code == 404
    assert client.delete(path, headers=other).status_code == 404
    assert client.get(EXPENSES).json()["items"] == [created]


def test_unknown_expense_is_404(client: TestClient) -> None:
    path = f"{EXPENSES}/{uuid4()}"

    assert client.patch(path, json={"amount": 5}).status_code == 404


def test_deleted_account_is_401(client: TestClient) -> None:
    response = client.post(
        EXPENSES,
        json={"amount": 5, "category": "food", "expense_date": "2026-12-05"},
        headers=as_user(uuid4()),
    )

    assert response.status_code == 401


def test_every_category_can_be_saved(client: TestClient) -> None:
    for category in ExpenseCategory:
        assert add(client, category=category)["category"] == category


def test_largest_amount_keeps_its_cents(client: TestClient, database_url: str) -> None:
    created = add(client, amount=9_999_999_999.99)

    assert created["amount"] == 9_999_999_999.99
    with psycopg.connect(database_url) as conn:
        row = conn.execute(
            "select amount::text from public.expenses where id = %s", (created["id"],)
        ).fetchone()
    assert row == ("9999999999.99",)


@pytest.mark.parametrize("note", ["'; drop table public.expenses; --", "%s {x} ₺"])
def test_note_is_stored_as_plain_text(client: TestClient, note: str) -> None:
    assert add(client, note=note)["note"] == note
