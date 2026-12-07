"""Verification of Supabase access tokens (asymmetric signing keys via JWKS)."""

from dataclasses import dataclass
from functools import lru_cache
from typing import Annotated, Any, Protocol

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient

from kinelo_api.config import Settings, get_settings

ALLOWED_ALGORITHMS = ["ES256", "RS256", "EdDSA"]
_bearer = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class AuthUser:
    id: str
    email: str | None
    claims: dict[str, Any]


class KeyResolver(Protocol):
    def resolve(self, token: str) -> Any: ...


class JwksKeyResolver:
    def __init__(self, url: str) -> None:
        # Cached key set (10 min) and a cooldown so tokens with unknown `kid`s cannot make us
        # refetch the JWKS on every request (audit cycle 88).
        self._client = PyJWKClient(
            url, cache_keys=True, lifespan=600, cooldown_duration=60, timeout=5
        )

    def resolve(self, token: str) -> Any:
        return self._client.get_signing_key_from_jwt(token).key


@lru_cache
def _default_resolver(url: str) -> KeyResolver:
    return JwksKeyResolver(url)


def get_key_resolver(settings: Annotated[Settings, Depends(get_settings)]) -> KeyResolver:
    return _default_resolver(settings.jwks_url)


def verify_token(token: str, key: Any, settings: Settings) -> AuthUser:
    """Decode and validate a token. Raises jwt.PyJWTError on any failure."""
    claims: dict[str, Any] = jwt.decode(
        token,
        key,
        algorithms=ALLOWED_ALGORITHMS,
        audience=settings.supabase_jwt_audience,
        issuer=settings.issuer,
        options={"require": ["exp", "sub", "iss", "aud"]},
    )
    email = claims.get("email")
    return AuthUser(
        id=str(claims["sub"]),
        email=email if isinstance(email, str) else None,
        claims=claims,
    )


def current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
    settings: Annotated[Settings, Depends(get_settings)],
    resolver: Annotated[KeyResolver, Depends(get_key_resolver)],
) -> AuthUser:
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="invalid_token",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not settings.auth_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="auth_not_configured"
        )
    if credentials is None:
        raise unauthorized
    try:
        key = resolver.resolve(credentials.credentials)
        return verify_token(credentials.credentials, key, settings)
    except jwt.PyJWTError:
        raise unauthorized from None
