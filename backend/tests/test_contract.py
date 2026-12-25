import json
from datetime import datetime
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app.export_openapi import OPENAPI_PATH, render_openapi

API = "/api/v1"
EXPENSE = {"amount": 120.5, "category": "food", "expense_date": "2026-12-01"}
INCOME = {"amount": 2500, "source": "scholarship", "income_date": "2026-12-01"}


def test_openapi_file_is_up_to_date() -> None:
    saved = json.loads(OPENAPI_PATH.read_text(encoding="utf-8"))

    assert saved == json.loads(render_openapi()), (
        "Run `python -m app.export_openapi` and commit docs/openapi.json"
    )


@pytest.mark.parametrize(
    ("path", "payload"), [("/expenses", EXPENSE), ("/incomes", INCOME)]
)
def test_amounts_are_json_numbers(
    client: TestClient, path: str, payload: dict[str, object]
) -> None:
    created = client.post(API + path, json=payload)

    assert created.status_code == 200
    assert created.json()["amount"] == payload["amount"]
    assert isinstance(client.get(API + path).json()["total_amount"], float)


@pytest.mark.parametrize(
    ("method", "path", "payload"),
    [
        ("POST", "/expenses", EXPENSE | {"category": "bogus"}),
        ("POST", "/expenses", EXPENSE | {"amount": 0}),
        ("POST", "/expenses", EXPENSE | {"amount": 1.234}),
        ("POST", "/expenses", EXPENSE | {"amount": 10_000_000_000}),
        ("POST", "/expenses", EXPENSE | {"note": "x" * 281}),
        ("POST", "/incomes", INCOME | {"source": "family"}),
        ("PATCH", f"/expenses/{uuid4()}", {"amount": None}),
        ("PATCH", "/expenses/not-a-uuid", {"amount": 5}),
        ("PATCH", f"/incomes/{uuid4()}", {"source": None}),
        ("DELETE", "/incomes/not-a-uuid", None),
        ("GET", "/expenses?month=2026-13", None),
        ("GET", "/expenses?category=bogus", None),
        ("GET", "/incomes?source=bogus", None),
        ("GET", "/budgets/current?month=hello", None),
        ("GET", "/dashboard/summary?month=2026-7", None),
        ("GET", "/insights/monthly-trend?months=0", None),
        ("GET", "/insights/monthly-trend?months=13", None),
        ("PUT", "/budgets/current", {"month": "hello", "target_amount": 100}),
        ("PUT", "/budgets/current", {"target_amount": -1}),
        ("PATCH", "/profile", {"full_name": "   "}),
        ("PATCH", "/profile", {"currency": "XYZ"}),
        ("PATCH", "/profile", {"monthly_budget_target": 100}),
    ],
)
def test_invalid_input_is_rejected(
    client: TestClient, method: str, path: str, payload: dict[str, object] | None
) -> None:
    assert client.request(method, API + path, json=payload).status_code == 422


def test_note_can_be_cleared(client: TestClient) -> None:
    response = client.patch(f"{API}/expenses/{uuid4()}", json={"note": None})

    assert response.status_code == 200
    assert response.json()["note"] is None


def test_list_filters(client: TestClient) -> None:
    match = client.get(f"{API}/expenses?month=2026-07&category=food").json()
    other = client.get(f"{API}/expenses?month=2026-07&category=rent").json()

    assert len(match["items"]) == 1
    assert other == {"items": [], "total_amount": 0}


def test_month_defaults_to_current_month(client: TestClient) -> None:
    month = client.get(f"{API}/budgets/current").json()["month"]

    assert abs((datetime.strptime(month, "%Y-%m") - datetime.now()).days) <= 32
