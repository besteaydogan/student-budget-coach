from collections.abc import Iterator
from uuid import UUID

import psycopg
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core.auth import get_current_user_id
from app.core.config import settings
from app.core.database import (
    DictPool,
    UserDb,
    create_pool,
    database_lifespan,
    user_connection,
)
from app.main import app as real_app
from tests.conftest import USER_ID, sign_up

ADD_BUDGET = (
    "insert into public.budgets (user_id, period_month, target_amount)"
    " values (%s, '2026-12-01', 7500)"
)
COUNT_BUDGETS = "select count(*) as total from public.budgets"


@pytest.fixture
def pool(database_url: str) -> Iterator[DictPool]:
    with create_pool(database_url) as pool:
        yield pool


@pytest.fixture
def users(database_url: str) -> tuple[UUID, UUID]:
    with psycopg.connect(database_url) as conn:
        return sign_up(conn, "ada@example.com"), sign_up(conn, "can@example.com")


def count_budgets(pool: DictPool, user_id: UUID) -> int:
    with user_connection(pool, user_id) as conn:
        row = conn.execute(COUNT_BUDGETS).fetchone()
    assert row is not None
    return row["total"]


def test_write_is_committed_and_read_back(
    pool: DictPool, users: tuple[UUID, UUID]
) -> None:
    ada, _ = users
    with user_connection(pool, ada) as conn:
        conn.execute(ADD_BUDGET, (ada,))

    assert count_budgets(pool, ada) == 1


def test_query_without_user_filter_stays_private(
    pool: DictPool, users: tuple[UUID, UUID]
) -> None:
    ada, can = users
    with user_connection(pool, ada) as conn:
        conn.execute(ADD_BUDGET, (ada,))

    assert count_budgets(pool, can) == 0


def test_error_rolls_everything_back(pool: DictPool, users: tuple[UUID, UUID]) -> None:
    ada, _ = users
    with pytest.raises(RuntimeError), user_connection(pool, ada) as conn:
        conn.execute(ADD_BUDGET, (ada,))
        raise RuntimeError("boom")

    assert count_budgets(pool, ada) == 0


def test_identity_does_not_leak_to_the_next_user_of_the_connection(
    pool: DictPool, users: tuple[UUID, UUID]
) -> None:
    ada, _ = users
    with user_connection(pool, ada) as conn:
        first = conn.info.backend_pid

    with pool.connection() as conn:
        assert conn.info.backend_pid == first
        row = conn.execute(
            "select current_user as role,"
            " current_setting('request.jwt.claims', true) as claims"
        ).fetchone()
    assert row == {"role": "postgres", "claims": ""}


@pytest.fixture
def api() -> FastAPI:
    """A tiny app that uses the real lifespan, dependency and error handler."""
    api = FastAPI(lifespan=database_lifespan)
    api.exception_handlers |= real_app.exception_handlers
    api.dependency_overrides[get_current_user_id] = lambda: USER_ID

    @api.get("/whoami")
    def whoami(db: UserDb) -> dict[str, object]:
        row = db.execute("select auth.uid() as id, current_user as role").fetchone()
        assert row is not None
        return row

    return api


def test_endpoint_runs_as_the_signed_in_user(
    api: FastAPI, database_url: str, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(settings, "database_url", database_url)

    with TestClient(api) as client:
        assert client.get("/whoami").json() == {
            "id": str(USER_ID),
            "role": "authenticated",
        }


def test_missing_database_url_is_503(
    api: FastAPI, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(settings, "database_url", "")

    with TestClient(api) as client:
        assert client.get("/whoami").status_code == 503


def test_unreachable_database_is_503(
    api: FastAPI, monkeypatch: pytest.MonkeyPatch
) -> None:
    url = "postgresql://nobody@127.0.0.1:1/none"
    monkeypatch.setattr(settings, "database_url", url)
    monkeypatch.setattr("app.core.database.POOL_TIMEOUT", 0.5)

    with TestClient(api) as client:
        assert client.get("/whoami").status_code == 503
