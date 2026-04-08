---
paths:
  - "backend/src/**/*.py"
  - "backend/alembic/**"
---
# Backend Patterns

## Layer Responsibilities

- **Router** (`router.py`): HTTP concerns only — parse request, call service, return response
- **Service** (`service.py`): Business logic, orchestration, validation beyond schema level
- **Repository** (`repository.py`): Database queries only — no business logic
- **Dependencies** (`dependencies.py`): FastAPI `Depends()` factories — DB session, auth, service instances

Never put business logic in routers or database queries in services.

## Async Patterns

- All DB operations are async: `await session.execute(...)`, `await session.scalar(...)`
- Session is injected via `Depends(get_db)` — never create sessions manually in route handlers
- Use `async with session.begin()` for transactions that span multiple operations

## Models & Migrations

- All models inherit the appropriate mixins from `src/models/base.py`:
  - `UUIDPrimaryKeyMixin` — UUID primary key
  - `TimestampMixin` — `created_at`, `updated_at`
  - `SoftDeleteMixin` — `deleted_at` (filter `IS NULL` in all queries)
- Import all models in `alembic/env.py` for autogenerate to detect them
- Migration filenames: `NNNN_<snake_case_description>.py` (e.g., `0002_add_posts_table.py`)
- Never edit migration files after they've been applied to any shared environment

## Pagination

Use `PaginationParams` + `PaginatedResponse[T]` from `src/core/pagination.py` for all list endpoints. Do not implement custom pagination schemes.

## Configuration

All settings come from `src/core/config.py::Settings` (pydantic-settings). Access via the `settings` singleton — never `os.environ.get()` directly in application code.
