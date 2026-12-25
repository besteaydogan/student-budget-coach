from functools import lru_cache
from typing import Annotated
from uuid import UUID

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.config import settings

AUDIENCE = "authenticated"
JWKS_ALGORITHMS = ["ES256", "RS256"]
SECRET_ALGORITHM = "HS256"

bearer = HTTPBearer(auto_error=False, description="Supabase access token")


@lru_cache
def _jwks_client(url: str) -> jwt.PyJWKClient:
    return jwt.PyJWKClient(url, timeout=5)


def _decode(token: str) -> dict[str, object]:
    issuer = f"{settings.supabase_url.rstrip('/')}/auth/v1"

    # The token only picks which key type is tried. Each key type accepts its
    # own algorithms, so a public key can never be used as an HS256 secret.
    if jwt.get_unverified_header(token).get("alg") == SECRET_ALGORITHM:
        if not settings.supabase_jwt_secret:
            raise jwt.InvalidAlgorithmError("Shared secret tokens are not enabled")
        key: object = settings.supabase_jwt_secret
        algorithms = [SECRET_ALGORITHM]
    else:
        client = _jwks_client(f"{issuer}/.well-known/jwks.json")
        key = client.get_signing_key_from_jwt(token).key
        algorithms = JWKS_ALGORITHMS

    return jwt.decode(
        token,
        key,
        algorithms=algorithms,
        audience=AUDIENCE,
        issuer=issuer,
        options={"require": ["exp", "sub", "aud", "iss"]},
    )


def get_current_user_id(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> UUID:
    """Return the Supabase user id from a verified access token."""
    unauthorized = HTTPException(
        status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or missing access token",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if credentials is None:
        raise unauthorized
    if not settings.supabase_url:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication is not configured",
        )

    try:
        return UUID(str(_decode(credentials.credentials)["sub"]))
    except jwt.PyJWKClientConnectionError as error:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Could not reach the authentication service",
        ) from error
    except (jwt.PyJWTError, ValueError) as error:
        raise unauthorized from error


CurrentUserId = Annotated[UUID, Depends(get_current_user_id)]
