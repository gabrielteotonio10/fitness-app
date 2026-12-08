"""Settings read from environment variables (see the root .env.example)."""

from functools import lru_cache
from urllib.parse import urlparse

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_LOCAL_HOSTS = {"localhost", "127.0.0.1", "::1"}


def _check_url(value: str) -> str:
    """Empty is allowed (auth then answers 503); otherwise https, or http only for localhost."""
    if not value:
        return value
    parsed = urlparse(value)
    if not parsed.hostname:
        raise ValueError("must be an absolute URL")
    if parsed.scheme == "https" or (parsed.scheme == "http" and parsed.hostname in _LOCAL_HOSTS):
        return value
    raise ValueError("must use https (http is allowed only for localhost)")


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    supabase_url: str = ""
    # Optional override; defaults to <supabase_url>/auth/v1/.well-known/jwks.json
    supabase_jwks_url: str = ""
    supabase_jwt_audience: str = "authenticated"
    api_cors_origins: str = ""
    # Interactive docs (/docs, /redoc, /openapi.json) are off unless explicitly enabled.
    api_docs_enabled: bool = False
    # Open Food Facts proxy (MX-002). Add a contact to the User-Agent in production, as OFF asks,
    # e.g. "KineloFitnessApp/0.1 (contact@example.org)".
    off_base_url: str = "https://world.openfoodfacts.org"
    off_search_url: str = "https://search.openfoodfacts.org"
    off_user_agent: str = "KineloFitnessApp/0.1"
    # Kept under OFF's documented 15 product reads and 10 searches per minute per IP.
    off_product_per_minute: int = 12
    off_search_per_minute: int = 8
    food_cache_ttl_seconds: int = 86400

    @field_validator("supabase_url", "supabase_jwks_url")
    @classmethod
    def _valid_url(cls, value: str) -> str:
        return _check_url(value.strip())

    @property
    def auth_configured(self) -> bool:
        return bool(self.supabase_url or self.supabase_jwks_url)

    @property
    def jwks_url(self) -> str:
        if self.supabase_jwks_url:
            return self.supabase_jwks_url
        return f"{self.supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"

    @property
    def issuer(self) -> str:
        return f"{self.supabase_url.rstrip('/')}/auth/v1"

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.api_cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
