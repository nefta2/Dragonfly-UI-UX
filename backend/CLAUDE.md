# Backend (FastAPI)

Python 3.12 async API at `backend/`. FastAPI, SQLAlchemy 2 async, Alembic, Clerk JWT auth, PostgreSQL.

## Dev

```bash
cd backend
uv sync                                         # install deps
uv run uvicorn src.main:app --reload            # http://localhost:8000
uv run pytest                                   # run tests
uv run ruff check src/ && uv run ruff format src/
uv run mypy src/
uv run alembic upgrade head                     # apply migrations
uv run alembic revision --autogenerate -m "desc" # new migration
```

## Project Layout

```
src/
  main.py          FastAPI app, middleware registration, router mounts
  core/
    config.py      Settings via pydantic-settings (reads .env)
    database.py    Async engine + session factory
    security.py    bcrypt hashing, JWT encode/decode
    clerk.py       Clerk JWT verification via JWKS
    middleware.py  Request ID, CORS
    pagination.py  PaginatedResponse, PaginationParams
  models/base.py   DeclarativeBase + UUIDPrimaryKeyMixin, TimestampMixin, SoftDeleteMixin
  auth/router.py   POST /api/v1/auth/sync  (Clerk upsert)
  users/           Full CRUD: router, service, repository, models, schemas, constants
alembic/versions/  Migration files (autogenerate from models)
tests/
  conftest.py      Async test engine, db_session, AsyncClient fixtures
  users/           Integration tests hitting real test DB
```

## Key Patterns

- All DB access is async (`AsyncSession`, `await session.execute(...)`)
- Service layer (`UserService`) owns business logic; repository layer owns queries
- Dependencies injected via `Depends()` — see `src/auth/dependencies.py`, `src/users/dependencies.py`
- Pydantic v2 schemas for all request/response — `model_config = {"from_attributes": True}` for ORM responses
- Soft deletes via `SoftDeleteMixin.deleted_at` — filter `deleted_at IS NULL` in all queries
- Pagination via `PaginationParams` + `PaginatedResponse[T]` — use for all list endpoints

## Auth

- Clerk JWT verified in `src/core/clerk.py::verify_clerk_token` (JWKS fetch from Clerk issuer)
- `get_current_user` dependency in `src/auth/dependencies.py` — apply to all protected endpoints
- `SECRET_KEY` is used for internal JWT (token generation); Clerk tokens use RS256 from Clerk's JWKS

## Tests

- Tests run against a real PostgreSQL test DB (`appdb_test`) — no mocking the database
- Test fixtures in `tests/conftest.py`: `test_engine` (session-scoped), `db_session` (per-test, rolled back), `client` (AsyncClient)
- Per-file ignores: `S101` (assert), `S106` (hardcoded passwords) allowed in test files only
