import json
import os
from collections.abc import Iterator
from pathlib import Path
from uuid import UUID, uuid4

import psycopg
import pytest
from fastapi import Request
from fastapi.testclient import TestClient
from psycopg import sql

from app.core.auth import get_current_user_id
from app.core.config import settings
from app.main import app

ADMIN_URL = os.environ.get("TEST_DATABASE_URL")
MIGRATIONS = Path(__file__).resolve().parents[2] / "supabase" / "migrations"
STUB = Path(__file__).with_name("supabase_stub.sql")

TEST_USER_HEADER = "X-Test-User"
USER_ID = UUID("11111111-1111-4111-8111-111111111111")
# Signs up before any migration has run.
EARLY_USER_ID = UUID("22222222-2222-4222-8222-222222222222")


def sign_up(db: psycopg.Connection, email: str, **metadata: str) -> UUID:
    user_id = uuid4()
    db.execute(
        "insert into auth.users values (%s, %s, %s)",
        (user_id, email, json.dumps(metadata)),
    )
    return user_id


@pytest.fixture(scope="session")
def database_url() -> Iterator[str]:
    """An empty database with every migration applied, dropped afterwards."""
    if not ADMIN_URL:
        pytest.skip("TEST_DATABASE_URL is not set, see backend/README.md")
    name = f"sbc_test_{uuid4().hex}"
    with psycopg.connect(ADMIN_URL, autocommit=True) as admin:
        admin.execute(sql.SQL("create database {}").format(sql.Identifier(name)))
        try:
            url = psycopg.conninfo.make_conninfo(ADMIN_URL, dbname=name)
            with psycopg.connect(url) as conn:
                conn.execute(STUB.read_text(encoding="utf-8"))
                conn.execute(
                    "insert into auth.users values (%s, 'early@example.com')",
                    (EARLY_USER_ID,),
                )
                for file in sorted(MIGRATIONS.glob("*.sql")):
                    conn.execute(file.read_text(encoding="utf-8"))
            yield url
        finally:
            admin.execute(
                sql.SQL("drop database {} with (force)").format(sql.Identifier(name))
            )


@pytest.fixture
def db(database_url: str) -> Iterator[psycopg.Connection]:
    """A table owner connection whose changes are rolled back after the test."""
    conn = psycopg.connect(database_url)
    try:
        yield conn
    finally:
        conn.rollback()
        conn.close()


@pytest.fixture
def users(database_url: str) -> tuple[UUID, UUID]:
    """Two fresh accounts, so tests never see each other's records."""
    with psycopg.connect(database_url) as conn:
        return sign_up(conn, "ada@example.com"), sign_up(conn, "can@example.com")


@pytest.fixture
def client(
    database_url: str, users: tuple[UUID, UUID], monkeypatch: pytest.MonkeyPatch
) -> Iterator[TestClient]:
    """A client signed in as the first user. `as_user` switches the account."""

    def fake_user(request: Request) -> UUID:
        return UUID(request.headers.get(TEST_USER_HEADER, str(users[0])))

    monkeypatch.setattr(settings, "database_url", database_url)
    monkeypatch.setitem(app.dependency_overrides, get_current_user_id, fake_user)
    with TestClient(app) as client:
        yield client


def add_expense(client: TestClient, **changes: object) -> dict:
    payload = {"amount": 120.5, "category": "food", "expense_date": "2026-12-05"}
    response = client.post("/api/v1/expenses", json=payload | changes)
    assert response.status_code == 200, response.text
    return response.json()


def add_income(client: TestClient, **changes: object) -> dict:
    payload = {"amount": 2500, "source": "scholarship", "income_date": "2026-12-01"}
    response = client.post("/api/v1/incomes", json=payload | changes)
    assert response.status_code == 200, response.text
    return response.json()


def set_budget(client: TestClient, amount: float, month: str = "2026-12") -> dict:
    response = client.put(
        "/api/v1/budgets/current", json={"month": month, "target_amount": amount}
    )
    assert response.status_code == 200, response.text
    return response.json()


def as_user(user_id: UUID) -> dict[str, str]:
    return {TEST_USER_HEADER: str(user_id)}


@pytest.fixture
def anonymous_client() -> TestClient:
    return TestClient(app)
