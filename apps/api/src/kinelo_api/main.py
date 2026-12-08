from functools import lru_cache
from typing import Annotated, Any

from fastapi import Depends, FastAPI, HTTPException, Path, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from kinelo_api.auth import AuthUser, current_user
from kinelo_api.config import get_settings
from kinelo_api.foods import FoodService, UpstreamError, urllib_fetcher


class Health(BaseModel):
    status: str


class Me(BaseModel):
    id: str
    email: str | None


class FoodSearchResult(BaseModel):
    items: list[dict[str, Any]]


class FoodItem(BaseModel):
    item: dict[str, Any]


@lru_cache
def get_food_service() -> FoodService:
    s = get_settings()
    return FoodService(
        fetch=urllib_fetcher(s.off_user_agent),
        base_url=s.off_base_url,
        search_url=s.off_search_url,
        product_per_minute=s.off_product_per_minute,
        search_per_minute=s.off_search_per_minute,
        cache_ttl_seconds=s.food_cache_ttl_seconds,
    )


UNAVAILABLE = HTTPException(
    status_code=503, detail="food_source_unavailable", headers={"Retry-After": "30"}
)


def create_app() -> FastAPI:
    settings = get_settings()
    docs = settings.api_docs_enabled
    app = FastAPI(
        title="Fitness API",
        version="0.1.0",
        docs_url="/docs" if docs else None,
        redoc_url="/redoc" if docs else None,
        openapi_url="/openapi.json" if docs else None,
    )
    origins = settings.cors_origins
    if origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=origins,
            allow_methods=["GET", "POST"],
            allow_headers=["Authorization", "Content-Type"],
        )

    @app.get("/health", response_model=Health)
    def health() -> Health:  # pyright: ignore[reportUnusedFunction]
        return Health(status="ok")

    @app.get("/v1/me", response_model=Me)
    def me(  # pyright: ignore[reportUnusedFunction]
        user: Annotated[AuthUser, Depends(current_user)],
    ) -> Me:
        return Me(id=user.id, email=user.email)

    # Packaged foods: public, non-personal data, so no sign-in is needed. Cached and rate-limited.
    @app.get("/v1/foods/search", response_model=FoodSearchResult)
    def food_search(  # pyright: ignore[reportUnusedFunction]
        response: Response,
        foods: Annotated[FoodService, Depends(get_food_service)],
        q: Annotated[str, Query(min_length=2, max_length=100)],
        lang: Annotated[str, Query(pattern=r"^(en|pt|es|fr|de|it)$")] = "en",
        country: Annotated[str | None, Query(pattern=r"^[a-z]{2}$")] = None,
    ) -> FoodSearchResult:
        try:
            items = foods.search(q, lang, country)
        except UpstreamError:
            raise UNAVAILABLE from None
        response.headers["Cache-Control"] = "public, max-age=3600"
        return FoodSearchResult(items=items)

    @app.get(
        "/v1/foods/barcode/{code}",
        response_model=FoodItem,
        responses={404: {"description": "not found"}, 422: {"description": "incomplete"}},
    )
    def food_barcode(  # pyright: ignore[reportUnusedFunction]
        response: Response,
        foods: Annotated[FoodService, Depends(get_food_service)],
        code: Annotated[str, Path(pattern=r"^\d{8,14}$")],
        lang: Annotated[str, Query(pattern=r"^(en|pt|es|fr|de|it)$")] = "en",
    ) -> FoodItem:
        try:
            outcome = foods.barcode(code, lang)
        except UpstreamError:
            raise UNAVAILABLE from None
        if outcome.status == "not_found":
            raise HTTPException(status_code=404, detail="not_found")
        if outcome.status == "incomplete" or outcome.item is None:
            raise HTTPException(status_code=422, detail="incomplete_nutrition")
        response.headers["Cache-Control"] = "public, max-age=86400"
        return FoodItem(item=outcome.item)

    return app


app = create_app()
