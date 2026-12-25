from uuid import UUID, uuid4

from fastapi.testclient import TestClient

from app.schemas.common import IncomeSource
from tests.conftest import as_user

INCOMES = "/api/v1/incomes"


def add(client: TestClient, **changes: object) -> dict:
    payload = {"amount": 2500, "source": "scholarship", "income_date": "2026-12-01"}
    response = client.post(INCOMES, json=payload | changes)
    assert response.status_code == 200, response.text
    return response.json()


def test_created_income_is_listed(client: TestClient) -> None:
    assert client.get(INCOMES).json() == {"items": [], "total_amount": 0}

    created = add(client, note="December")

    assert created["amount"] == 2500
    assert created["source"] == "scholarship"
    assert created["income_date"] == "2026-12-01"
    assert created["note"] == "December"
    assert client.get(INCOMES).json() == {"items": [created], "total_amount": 2500}


def test_filters_and_total(client: TestClient) -> None:
    add(client, income_date="2026-11-30")
    first = add(client, income_date="2026-12-01", amount=0.1)
    last = add(client, income_date="2026-12-31", amount=0.2, source="freelance")

    december = client.get(f"{INCOMES}?month=2026-12").json()
    assert december == {"items": [last, first], "total_amount": 0.3}
    freelance = client.get(f"{INCOMES}?month=2026-12&source=freelance").json()
    assert freelance == {"items": [last], "total_amount": 0.2}


def test_update_changes_only_sent_fields(client: TestClient) -> None:
    created = add(client, note="December")

    updated = client.patch(
        f"{INCOMES}/{created['id']}",
        json={"amount": 2750, "source": "part_time_job", "income_date": "2026-12-05"},
    ).json()

    assert updated == created | {
        "amount": 2750,
        "source": "part_time_job",
        "income_date": "2026-12-05",
        "updated_at": updated["updated_at"],
    }
    assert client.get(INCOMES).json()["items"] == [updated]


def test_delete(client: TestClient) -> None:
    created = add(client)
    path = f"{INCOMES}/{created['id']}"

    assert client.delete(path).json() == {"deleted": True, "id": created["id"]}
    assert client.get(INCOMES).json()["items"] == []
    assert client.delete(path).status_code == 404


def test_other_user_cannot_reach_the_income(
    client: TestClient, users: tuple[UUID, UUID]
) -> None:
    created = add(client)
    path, other = f"{INCOMES}/{created['id']}", as_user(users[1])

    assert client.get(INCOMES, headers=other).json()["items"] == []
    assert client.patch(path, json={"amount": 1}, headers=other).status_code == 404
    assert client.delete(path, headers=other).status_code == 404
    assert client.get(INCOMES).json()["items"] == [created]


def test_expense_id_is_not_an_income(client: TestClient) -> None:
    expense = client.post(
        "/api/v1/expenses",
        json={"amount": 5, "category": "food", "expense_date": "2026-12-05"},
    ).json()

    assert client.delete(f"{INCOMES}/{expense['id']}").status_code == 404
    assert client.patch(f"{INCOMES}/{uuid4()}", json={}).status_code == 404


def test_every_source_can_be_saved(client: TestClient) -> None:
    for source in IncomeSource:
        assert add(client, source=source)["source"] == source
