from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from kinelo_api.auth import AuthUser, current_user
from kinelo_api.config import get_settings


class Health(BaseModel):
    status: str


class Me(BaseModel):
    id: str
    email: str | None


def create_app() -> FastAPI:
    app = FastAPI(title="Fitness API", version="0.1.0")
    origins = get_settings().cors_origins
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

    return app


app = create_app()
