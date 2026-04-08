---
paths:
  - "backend/src/**/*.py"
---
# API Conventions

## REST Design

- All routes mounted under `/api/v1` prefix (configured in `backend/src/core/config.py`)
- Resource names are plural nouns: `/users`, `/posts`, not `/user`, `/getPost`
- Use standard HTTP methods: GET (read), POST (create), PATCH (partial update), DELETE (remove)
- Return `201 Created` for POST, `204 No Content` for DELETE, `200 OK` for others
- Paginated list endpoints use `PaginatedResponse[T]` from `backend/src/core/pagination.py`

## Request / Response

- All input validated via Pydantic v2 schemas — never access `request.body()` raw
- Response schemas use `model_config = {"from_attributes": True}` when serialising ORM models
- Never expose internal IDs (database auto-increments) — use UUIDs for all public identifiers
- Never return password hashes, raw secrets, or internal stack traces in responses

## Versioning

- Breaking changes require a new version prefix (`/api/v2/...`)
- Non-breaking additions (new optional fields, new endpoints) are safe in the existing version

## Error Responses

All errors follow FastAPI's default `{"detail": "..."}` shape. Use `HTTPException` with appropriate status codes. Register custom exception types in `backend/src/core/exceptions.py`.
