from uuid import UUID

import pytest
from fastapi.testclient import TestClient

from app.services import insight_service
from tests.conftest import add_expense, add_income, as_user, set_budget

INSIGHTS = "/api/v1/insights"


@pytest.fixture(autouse=True)
def december(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(insight_service, "current_month", lambda: "2026-12")


def types(client: TestClient, **headers: str) -> list[str]:
    response = client.get(f"{INSIGHTS}/spending", headers=headers).json()
    assert response["month"] == "2026-12"
    return [insight["type"] for insight in response["insights"]]


def test_new_user_gets_empty_results(client: TestClient) -> None:
    assert client.get(f"{INSIGHTS}/spending-by-category").json() == {
        "month": "2026-12",
        "total_expense": 0,
        "categories": [],
    }
    assert types(client) == []


def test_categories_are_sorted_by_amount(client: TestClient) -> None:
    add_expense(client, amount=10, category="food")
    add_expense(client, amount=20, category="food")
    add_expense(client, amount=60, category="rent")
    add_expense(client, amount=999, category="social", expense_date="2026-11-30")

    assert client.get(f"{INSIGHTS}/spending-by-category?month=2026-12").json() == {
        "month": "2026-12",
        "total_expense": 90,
        "categories": [
            {
                "category": "rent",
                "total_amount": 60,
                "transaction_count": 1,
                "percent_of_total": 66.67,
            },
            {
                "category": "food",
                "total_amount": 30,
                "transaction_count": 2,
                "percent_of_total": 33.33,
            },
        ],
    }


def test_trend_fills_empty_months(client: TestClient) -> None:
    add_income(client, amount=100, income_date="2026-10-31")
    add_expense(client, amount=40, expense_date="2026-10-01")
    add_expense(client, amount=25, expense_date="2026-12-31")
    add_expense(client, amount=999, expense_date="2026-09-30")
    add_expense(client, amount=999, expense_date="2027-01-01")

    def item(month: str, income: float, expense: float) -> dict:
        return {
            "month": month,
            "total_income": income,
            "total_expense": expense,
            "net_balance": income - expense,
        }

    assert client.get(f"{INSIGHTS}/monthly-trend?months=3").json() == {
        "months": 3,
        "items": [
            item("2026-10", 100, 40),
            item("2026-11", 0, 0),
            item("2026-12", 0, 25),
        ],
    }


@pytest.mark.parametrize(
    ("query", "first", "count"),
    [("", "2026-07", 6), ("?months=1", "2026-12", 1), ("?months=12", "2026-01", 12)],
)
def test_trend_length(client: TestClient, query: str, first: str, count: int) -> None:
    items = client.get(f"{INSIGHTS}/monthly-trend{query}").json()["items"]

    assert (items[0]["month"], len(items)) == (first, count)
    assert items[-1]["month"] == "2026-12"


def test_budget_warning_at_80_percent_but_not_at_50(client: TestClient) -> None:
    set_budget(client, 100)
    add_expense(client, amount=50)
    assert types(client) == ["top_category"]

    add_expense(client, amount=30)
    assert types(client) == ["budget_warning", "top_category"]


def test_all_rules_together(client: TestClient) -> None:
    set_budget(client, 100)
    add_expense(client, amount=50, expense_date="2026-11-10")
    add_expense(client, amount=150)

    assert types(client) == ["budget_exceeded", "spending_increase", "top_category"]


def test_other_user_sees_nothing(client: TestClient, users: tuple[UUID, UUID]) -> None:
    set_budget(client, 100)
    add_expense(client, amount=150)
    other = as_user(users[1])

    assert types(client, **other) == []
    trend = client.get(f"{INSIGHTS}/monthly-trend", headers=other).json()["items"]
    assert all(item["total_expense"] == 0 for item in trend)
