from uuid import UUID

from fastapi.testclient import TestClient

from tests.conftest import add_expense, add_income, as_user, set_budget

SUMMARY = "/api/v1/dashboard/summary"


def read(client: TestClient, **headers: str) -> dict:
    return client.get(f"{SUMMARY}?month=2026-12", headers=headers).json()


def test_new_user_gets_zeros(client: TestClient) -> None:
    assert read(client) == {
        "month": "2026-12",
        "total_income": 0,
        "total_expense": 0,
        "net_balance": 0,
        "budget": {
            "target_amount": 0,
            "spent_amount": 0,
            "remaining_amount": 0,
            "usage_percent": 0,
        },
        "recent_transactions": [],
    }


def test_totals_match_to_the_cent(client: TestClient) -> None:
    set_budget(client, 1000)
    for amount in (0.1, 0.2, 499.99):
        add_expense(client, amount=amount)
    for amount in (2500, 1200.35):
        add_income(client, amount=amount)
    add_expense(client, amount=77, expense_date="2026-11-30")
    add_income(client, amount=77, income_date="2027-01-01")

    summary = read(client)

    assert summary["total_income"] == 3700.35
    assert summary["total_expense"] == 500.29
    assert summary["net_balance"] == 3200.06
    assert summary["budget"] == {
        "target_amount": 1000,
        "spent_amount": 500.29,
        "remaining_amount": 499.71,
        "usage_percent": 50.03,
    }


def test_balance_can_be_negative(client: TestClient) -> None:
    add_expense(client, amount=80)
    add_income(client, amount=30)

    assert read(client)["net_balance"] == -50


def test_recent_transactions_mix_both_types(client: TestClient) -> None:
    expense = add_expense(client, expense_date="2026-12-03", note="Lunch")
    income = add_income(client, income_date="2026-12-04")

    assert read(client)["recent_transactions"] == [
        {
            "id": income["id"],
            "type": "income",
            "amount": 2500,
            "category": None,
            "source": "scholarship",
            "transaction_date": "2026-12-04",
            "note": None,
        },
        {
            "id": expense["id"],
            "type": "expense",
            "amount": 120.5,
            "category": "food",
            "source": None,
            "transaction_date": "2026-12-03",
            "note": "Lunch",
        },
    ]


def test_only_the_five_newest_are_returned(client: TestClient) -> None:
    created = [add_expense(client, expense_date=f"2026-12-0{d}") for d in range(1, 8)]

    recent = read(client)["recent_transactions"]

    assert [r["id"] for r in recent] == [c["id"] for c in reversed(created[2:])]


def test_other_user_sees_nothing(client: TestClient, users: tuple[UUID, UUID]) -> None:
    add_expense(client)
    add_income(client)

    other = read(client, **as_user(users[1]))

    assert (other["total_income"], other["total_expense"]) == (0, 0)
    assert other["recent_transactions"] == []
