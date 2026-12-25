import json
from collections.abc import AsyncIterator, Iterator
from contextlib import asynccontextmanager, contextmanager
from typing import Annotated, Any
from uuid import UUID

from fastapi import Depends, FastAPI, HTTPException, Request, status
from psycopg import Connection, errors
from psycopg.rows import DictRow, dict_row
from psycopg_pool import ConnectionPool

from app.core.auth import CurrentUserId
from app.core.config import settings

# Seconds a request waits for a free connection.
POOL_TIMEOUT = 8

DictConnection = Connection[DictRow]
DictPool = ConnectionPool[DictConnection]


def create_pool(url: str) -> DictPool:
    return ConnectionPool(
        url,
        kwargs={
            "row_factory": dict_row,
            "connect_timeout": 5,
            # Supabase's transaction pooler does not support prepared statements.
            "prepare_threshold": None,
        },
        # Start without waiting for the database, connect on the first request.
        min_size=0,
        max_size=10,
        timeout=POOL_TIMEOUT,
        check=ConnectionPool.check_connection,
        open=False,
    )


@asynccontextmanager
async def database_lifespan(app: FastAPI) -> AsyncIterator[None]:
    app.state.db_pool = None
    if not settings.database_url:
        yield
        return
    with create_pool(settings.database_url) as pool:
        app.state.db_pool = pool
        yield


@contextmanager
def user_connection(pool: DictPool, user_id: UUID) -> Iterator[DictConnection]:
    """One transaction that runs as the given user.

    It commits on success and rolls back on an exception. The role switch turns
    row level security on, which the table owner would otherwise bypass. Both
    settings end with the transaction, so they never leak to the next request.
    """
    claims: dict[str, Any] = {"sub": str(user_id), "role": "authenticated"}
    with pool.connection() as conn, conn.transaction():
        conn.execute(
            "select set_config('request.jwt.claims', %s, true),"
            " set_config('role', 'authenticated', true)",
            (json.dumps(claims),),
        )
        yield conn


@contextmanager
def missing_account_is_401() -> Iterator[None]:
    """A token outlives a deleted account by up to an hour."""
    try:
        yield
    except errors.ForeignKeyViolation as error:
        raise account_not_found() from error


def account_not_found() -> HTTPException:
    return HTTPException(
        status.HTTP_401_UNAUTHORIZED, detail="Account no longer exists"
    )


def get_user_db(request: Request, user_id: CurrentUserId) -> Iterator[DictConnection]:
    pool: DictPool | None = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE, detail="Database is not configured"
        )
    with user_connection(pool, user_id) as conn:
        yield conn


# scope="function" commits before the response is sent, so a client that gets a
# success can read its own write right away.
UserDb = Annotated[DictConnection, Depends(get_user_db, scope="function")]
