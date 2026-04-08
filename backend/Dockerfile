# Development stage
FROM python:3.12-slim AS development

WORKDIR /app

RUN pip install uv

COPY pyproject.toml ./
COPY alembic.ini ./

RUN uv sync --no-install-project

COPY src/ ./src/
COPY alembic/ ./alembic/
COPY tests/ ./tests/

CMD ["uv", "run", "uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]

# Production stage
FROM python:3.12-slim AS production

WORKDIR /app

RUN pip install uv && useradd -m -u 1000 appuser

COPY pyproject.toml ./
COPY alembic.ini ./

RUN uv sync --no-install-project --no-dev

COPY src/ ./src/
COPY alembic/ ./alembic/

RUN chown -R appuser:appuser /app
USER appuser

EXPOSE 8000

CMD ["uv", "run", "uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
