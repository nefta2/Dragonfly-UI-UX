---
name: qa-api-users-crud
description: QA validation skill for the users CRUD API endpoints. Covers list pagination, create, read, update, delete operations, auth enforcement, and validation error handling.
user-invocable: false
context: fork
agent: qa-engineer
---

# QA: API Users CRUD

## Feature
Users REST API. Routes: `GET/POST /api/v1/users`, `GET/PATCH/DELETE /api/v1/users/{user_id}`. Full CRUD with pagination, soft deletes, and auth enforcement. Evidence: `backend/src/users/router.py`, `backend/src/users/service.py`, `backend/src/users/repository.py`.

## Preconditions
- Auth state: requires a valid Bearer JWT (internal JWT from `create_access_token` or Clerk token via auth/sync)
- Backend API must be running
- PostgreSQL must be running and migrations applied
- For create/delete tests: only on local or dev environments unless explicitly approved

## Happy Paths

### List Users
1. `GET /api/v1/users` with valid Bearer token returns 200 with `{items: [...], total: N, page: 1, pages: N}`
2. Pagination params `?page=1&page_size=10` work correctly

### Create User
3. `POST /api/v1/users` with `{"email": "new@example.com", "password": "secure123"}` returns 201 and `UserResponse` (id is UUID, no password_hash in response)

### Get User
4. `GET /api/v1/users/{uuid}` returns 200 with correct `UserResponse`

### Update User
5. `PATCH /api/v1/users/{uuid}` with `{"email": "updated@example.com"}` returns 200 with updated email
6. `PATCH /api/v1/users/{uuid}` with `{"role": "admin"}` returns 200 with updated role

### Delete User
7. `DELETE /api/v1/users/{uuid}` returns 204 No Content

## Variations / Edge Cases
1. `GET /api/v1/users` without auth → 401
2. `POST /api/v1/users` with duplicate email → 409 Conflict
3. `POST /api/v1/users` with password shorter than 8 chars → 422
4. `POST /api/v1/users` with invalid email format → 422
5. `GET /api/v1/users/{non-existent-uuid}` → 404
6. `PATCH /api/v1/users/{non-existent-uuid}` → 404
7. `DELETE /api/v1/users/{non-existent-uuid}` → 404
8. Response never includes `password_hash` field

## Environment Restrictions
- **Local/Dev**: All checks allowed (create, update, delete test users)
- **Staging/QA**: Authenticated smoke checks; destructive operations (create/delete) require explicit approval
- **Production/Prod/Live**: Smoke-only — verify list endpoint responds; no user creation or deletion

## Failure Handling & Issue Triage
1. Record: environment, endpoint, request body, response status, response body, reproduction steps
2. `gh issue list --search "users CRUD API"` for duplicates
3. Update existing or create: `gh issue create --title "QA: Users CRUD — <endpoint> <symptom>" --label "qa,bug"`
