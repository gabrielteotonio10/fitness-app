FROM python:3.12-slim
COPY --from=ghcr.io/astral-sh/uv:0.13.10 /uv /usr/local/bin/uv
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project
COPY src ./src
RUN uv sync --frozen --no-dev
RUN useradd --create-home app
USER app
EXPOSE 8000
CMD ["uv", "run", "--no-sync", "uvicorn", "kinelo_api.main:app", "--host", "0.0.0.0", "--port", "8000"]
