import time
from typing import Any

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi.testclient import TestClient

from kinelo_api.auth import get_key_resolver
from kinelo_api.config import Settings, get_settings
from kinelo_api.main import create_app

ISS = "https://proj.supabase.co/auth/v1"


class FixedResolver:
    def __init__(self, key: Any) -> None:
        self.key = key

    def resolve(self, token: str) -> Any:
        return self.key


def make_token(private: Any, **overrides: Any) -> str:
    claims: dict[str, Any] = {
        "sub": "user-1",
        "email": "a@b.co",
        "aud": "authenticated",
        "iss": ISS,
        "exp": int(time.time()) + 300,
    }
    claims.update(overrides)
    claims = {k: v for k, v in claims.items() if v is not None}
    return jwt.encode(claims, private, algorithm="ES256")


PRIVATE = ec.generate_private_key(ec.SECP256R1())
OTHER = ec.generate_private_key(ec.SECP256R1())


@pytest.fixture
def client() -> TestClient:
    app = create_app()
    app.dependency_overrides[get_settings] = lambda: Settings(
        supabase_url="https://proj.supabase.co"
    )
    app.dependency_overrides[get_key_resolver] = lambda: FixedResolver(PRIVATE.public_key())
    return TestClient(app)


def bearer(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_health_is_public(client: TestClient) -> None:
    assert client.get("/health").json() == {"status": "ok"}


def test_me_requires_token(client: TestClient) -> None:
    assert client.get("/v1/me").status_code == 401


def test_me_accepts_valid_token(client: TestClient) -> None:
    r = client.get("/v1/me", headers=bearer(make_token(PRIVATE)))
    assert r.status_code == 200
    assert r.json() == {"id": "user-1", "email": "a@b.co"}


@pytest.mark.parametrize(
    "overrides",
    [
        {"exp": int(time.time()) - 10},
        {"aud": "other"},
        {"iss": "https://evil.example/auth/v1"},
        {"sub": None},
        {"exp": None},
    ],
)
def test_me_rejects_bad_claims(client: TestClient, overrides: dict[str, Any]) -> None:
    r = client.get("/v1/me", headers=bearer(make_token(PRIVATE, **overrides)))
    assert r.status_code == 401


def test_me_rejects_wrong_signature(client: TestClient) -> None:
    assert client.get("/v1/me", headers=bearer(make_token(OTHER))).status_code == 401


def test_me_rejects_alg_none(client: TestClient) -> None:
    claims = {"sub": "x", "aud": "authenticated", "iss": ISS, "exp": 9999999999}
    token = jwt.PyJWT().encode(claims, "", algorithm="none")  # pyright: ignore[reportArgumentType]
    assert client.get("/v1/me", headers=bearer(token)).status_code == 401


def test_unconfigured_auth_answers_503() -> None:
    app = create_app()
    app.dependency_overrides[get_settings] = lambda: Settings(supabase_url="")
    app.dependency_overrides[get_key_resolver] = lambda: FixedResolver(PRIVATE.public_key())
    res = TestClient(app).get("/v1/me", headers={"Authorization": "Bearer x"})
    assert res.status_code == 503


@pytest.mark.parametrize(
    "url",
    ["proj.supabase.co", "http://proj.supabase.co", "ftp://proj.supabase.co", "https://"],
)
def test_rejects_insecure_or_relative_supabase_url(url: str) -> None:
    with pytest.raises(ValueError):
        Settings(supabase_url=url)


def test_allows_https_and_local_http() -> None:
    assert Settings(supabase_url="https://proj.supabase.co").issuer == ISS
    assert Settings(supabase_url="http://127.0.0.1:54321").supabase_url


def test_docs_disabled_by_default() -> None:
    app = create_app()
    client = TestClient(app)
    assert client.get("/docs").status_code == 404
    assert client.get("/openapi.json").status_code == 404
