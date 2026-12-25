import json
import os
from collections.abc import Iterator
from pathlib import Path
from uuid import UUID, uuid4

import psycopg
import pytest
from fastapi.testclient import TestClient
from psycopg import sql

from app.core.auth import get_current_user_id
from app.main import app

ADMIN_URL = os.environ.get("TEST_DATABASE_URL")
MIGRATIONS = Path(__file__).resolve().parents[2] / "supabase" / "migrations"
STUB = Path(__file__).with_name("supabase_stub.sql")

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
def client() -> Iterator[TestClient]:
    """A client with a signed-in user."""
    app.dependency_overrides[get_current_user_id] = lambda: USER_ID
    yield TestClient(app)
    app.dependency_overrides.clear()


@pytest.fixture
def anonymous_client() -> TestClient:
    return TestClient(app)
