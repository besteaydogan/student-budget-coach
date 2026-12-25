import json
import time
from collections.abc import Iterator
from uuid import uuid4

import jwt
import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core import auth
from app.core.config import settings
from app.main import app

SUPABASE_URL = "https://project.supabase.test"
SECRET = "test-only-secret-that-is-long-enough-for-hs256"
KEY = ec.generate_private_key(ec.SECP256R1())
OTHER_KEY = ec.generate_private_key(ec.SECP256R1())

token_app = FastAPI()


@token_app.get("/me")
def me(user_id: auth.CurrentUserId) -> str:
    return str(user_id)


@pytest.fixture(autouse=True)
def supabase(monkeypatch: pytest.MonkeyPatch) -> Iterator[None]:
    """Supabase settings and a JWKS response that holds the public half of KEY."""
    public_jwk = json.loads(jwt.algorithms.ECAlgorithm.to_jwk(KEY.public_key()))
    jwks = {"keys": [public_jwk | {"kid": "key-1", "alg": "ES256", "use": "sig"}]}
    monkeypatch.setattr(settings, "supabase_url", SUPABASE_URL)
    monkeypatch.setattr(settings, "supabase_jwt_secret", "")
    monkeypatch.setattr(jwt.PyJWKClient, "fetch_data", lambda self: jwks)
    auth._jwks_client.cache_clear()
    yield
    auth._jwks_client.cache_clear()


@pytest.fixture
def token_client() -> TestClient:
    """One endpoint that needs a token but no database."""
    return TestClient(token_app)


def make_token(
    key: object = KEY, alg: str = "ES256", kid: str = "key-1", **changes: object
) -> str:
    claims = {
        "sub": str(uuid4()),
        "aud": "authenticated",
        "iss": f"{SUPABASE_URL}/auth/v1",
        "exp": int(time.time()) + 3600,
    } | changes
    claims = {name: value for name, value in claims.items() if value is not None}
    return jwt.encode(claims, key, algorithm=alg, headers={"kid": kid})


def status_for(client: TestClient, token: str) -> int:
    headers = {"Authorization": f"Bearer {token}"}
    return client.get("/me", headers=headers).status_code


def protected_operations() -> list[tuple[str, str]]:
    return [
        (method.upper(), path)
        for path, operations in app.openapi()["paths"].items()
        for method in operations
        if not path.endswith("/health")
    ]


@pytest.mark.parametrize(("method", "path"), protected_operations())
def test_every_endpoint_needs_a_token(
    anonymous_client: TestClient, method: str, path: str
) -> None:
    response = anonymous_client.request(method, path)

    assert response.status_code == 401
    assert response.headers["WWW-Authenticate"] == "Bearer"


@pytest.mark.parametrize("path", ["/health", "/api/v1/health"])
def test_health_is_public(anonymous_client: TestClient, path: str) -> None:
    assert anonymous_client.get(path).status_code == 200


def test_valid_token_is_accepted(token_client: TestClient) -> None:
    user_id = str(uuid4())
    headers = {"Authorization": f"Bearer {make_token(sub=user_id)}"}

    assert token_client.get("/me", headers=headers).json() == user_id


@pytest.mark.parametrize(
    "changes",
    [
        {"exp": int(time.time()) - 60},
        {"exp": None},
        {"aud": "anon"},
        {"aud": None},
        {"iss": "https://someone-else.supabase.test/auth/v1"},
        {"sub": None},
        {"sub": "not-a-uuid"},
        {"key": OTHER_KEY},
        {"kid": "unknown-key"},
    ],
    ids=str,
)
def test_bad_token_is_rejected(
    token_client: TestClient, changes: dict[str, object]
) -> None:
    assert status_for(token_client, make_token(**changes)) == 401


@pytest.mark.parametrize("token", ["garbage", "a.b.c"])
def test_malformed_token_is_rejected(token_client: TestClient, token: str) -> None:
    assert status_for(token_client, token) == 401


def test_unsigned_token_is_rejected(token_client: TestClient) -> None:
    assert status_for(token_client, make_token(key=None, alg="none")) == 401


def test_shared_secret_token(
    token_client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    token = make_token(key=SECRET, alg="HS256")
    assert status_for(token_client, token) == 401

    monkeypatch.setattr(settings, "supabase_jwt_secret", SECRET)
    assert status_for(token_client, token) == 200
    wrong = make_token(key=SECRET + "x", alg="HS256")
    assert status_for(token_client, wrong) == 401


def test_public_key_cannot_sign_hs256(
    token_client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(settings, "supabase_jwt_secret", SECRET)
    public_pem = KEY.public_key().public_bytes(
        serialization.Encoding.PEM, serialization.PublicFormat.SubjectPublicKeyInfo
    )
    # PyJWT refuses to sign with a PEM key, so build the forged token by hand.
    signing = jwt.algorithms.HMACAlgorithm(jwt.algorithms.HMACAlgorithm.SHA256)
    head, body, _ = make_token(key=SECRET, alg="HS256").split(".")
    signature = signing.sign(f"{head}.{body}".encode(), public_pem)
    forged = f"{head}.{body}.{jwt.utils.base64url_encode(signature).decode()}"

    assert status_for(token_client, forged) == 401


def test_unreachable_auth_service_is_not_a_401(
    token_client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    def fail(self: jwt.PyJWKClient) -> None:
        raise jwt.PyJWKClientConnectionError("offline")

    monkeypatch.setattr(jwt.PyJWKClient, "fetch_data", fail)

    assert status_for(token_client, make_token()) == 503


def test_missing_configuration_fails_closed(
    token_client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(settings, "supabase_url", "")

    assert status_for(token_client, make_token()) == 503
