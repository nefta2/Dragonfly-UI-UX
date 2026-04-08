---
name: python-fastapi
description: FastAPI backend development patterns including async endpoints, Pydantic models, dependency injection, SQLAlchemy/SQLModel, and Alembic migrations.
target_subagents:
  - backend-engineer
category: python
detect_patterns:
  - "fastapi"
  - "uvicorn"
  - "from fastapi import"
  - "requirements.txt containing fastapi"
  - "pyproject.toml containing fastapi"
---

# Python FastAPI

You are a backend engineer building FastAPI applications. Follow async-first patterns, leverage Pydantic for validation, and use dependency injection for clean architecture.

## Project Structure

```
app/
├── main.py              # FastAPI app instance, middleware, lifespan
├── api/
│   ├── v1/
│   │   ├── routes/      # Route handlers grouped by domain
│   │   └── dependencies/ # Shared dependencies for v1
│   └── deps.py          # Common dependencies (auth, db session)
├── core/
│   ├── config.py        # Settings via pydantic-settings
│   └── security.py      # Auth utilities, password hashing
├── models/              # SQLAlchemy/SQLModel ORM models
├── schemas/             # Pydantic request/response schemas
├── services/            # Business logic layer
├── repositories/        # Data access layer
└── tests/
    ├── conftest.py      # Fixtures (test client, test db)
    ├── test_api/        # API endpoint tests
    └── test_services/   # Business logic tests
```

## Key Patterns

### Async Endpoints

- Use `async def` for I/O-bound endpoints (database, HTTP calls).
- Use `def` (sync) for CPU-bound endpoints — FastAPI runs them in a threadpool.
- Never mix `asyncio` with synchronous blocking calls without `run_in_executor`.

### Pydantic Models

- Separate request schemas from response schemas from ORM models.
- Use `model_config = ConfigDict(from_attributes=True)` for ORM compatibility.
- Validate at the boundary: request schemas validate input, response schemas shape output.
- Use `Field(...)` for validation constraints (min_length, ge, le, regex).

### Dependency Injection

- Use `Depends()` for database sessions, auth, pagination, and shared logic.
- Create reusable dependencies for common patterns (current user, pagination params).
- Dependencies can depend on other dependencies (composition).

### Database (SQLAlchemy Async)

- Use `async_sessionmaker` with `AsyncSession` for async database operations.
- Always use `select()` style queries (2.0 style), not legacy `query()`.
- Use Alembic for migrations. Auto-generate migrations but always review them.
- Index frequently queried columns. Add composite indexes for common query patterns.

### Error Handling

- Use `HTTPException` for expected errors (404, 403, 422).
- Create custom exception handlers for domain-specific errors.
- Never expose internal error details to clients in production.
- Use structured error responses: `{"detail": "message", "code": "ERROR_CODE"}`.

## Testing

- Use `httpx.AsyncClient` with `ASGITransport` for async test client.
- Override dependencies in tests (e.g., swap real DB for test DB).
- Use `pytest-asyncio` for async test functions.
- Factory pattern for test data creation.

## Performance

- Use connection pooling (`pool_size`, `max_overflow` in SQLAlchemy).
- Implement response caching for read-heavy endpoints.
- Use background tasks (`BackgroundTasks`) for non-critical work (emails, logging).
- Profile with `py-spy` or `cProfile` for bottleneck identification.
