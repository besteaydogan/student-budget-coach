from collections.abc import Iterator
from uuid import UUID

import pytest
from fastapi.testclient import TestClient

from app.core.auth import get_current_user_id
from app.main import app

USER_ID = UUID("11111111-1111-4111-8111-111111111111")


@pytest.fixture
def client() -> Iterator[TestClient]:
    """A client with a signed-in user."""
    app.dependency_overrides[get_current_user_id] = lambda: USER_ID
    yield TestClient(app)
    app.dependency_overrides.clear()


@pytest.fixture
def anonymous_client() -> TestClient:
    return TestClient(app)
