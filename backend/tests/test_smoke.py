import pytest
from fastapi.testclient import TestClient

READ_PATHS = [
    "/health",
    "/api/v1/health",
    "/api/v1/profile",
    "/api/v1/incomes",
    "/api/v1/expenses",
    "/api/v1/budgets/current",
    "/api/v1/dashboard/summary",
    "/api/v1/insights/spending-by-category",
    "/api/v1/insights/monthly-trend",
    "/api/v1/insights/spending",
]


@pytest.mark.parametrize("path", READ_PATHS)
def test_read_endpoints_respond(client: TestClient, path: str) -> None:
    assert client.get(path).status_code == 200


def test_expense_amount_must_be_positive(client: TestClient) -> None:
    response = client.post(
        "/api/v1/expenses",
        json={"amount": -1, "category": "food", "expense_date": "2026-12-01"},
    )

    assert response.status_code == 422
