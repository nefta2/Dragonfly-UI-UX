---
name: qa-api-auth-sync
description: QA validation skill for the Clerk user sync endpoint (POST /api/v1/auth/sync). Covers successful upsert, duplicate handling, and auth error cases.
user-invocable: false
context: fork
agent: qa-engineer
---

# QA: API Auth Sync

## Feature
Clerk user sync endpoint. Route: `POST /api/v1/auth/sync`. Verifies a Clerk Bearer JWT and upserts the user in the local database. Called automatically by the `_authenticated` layout on first load. Evidence: `backend/src/auth/router.py`, `backend/src/core/clerk.py`, `apps/app/src/routes/_authenticated.tsx`.

## Preconditions
- Auth state: requires a valid Clerk Bearer JWT (obtained from a signed-in Clerk session)
- Backend API must be running at `http://localhost:8000` (or target env URL)
- PostgreSQL must be running and migrations applied

## Happy Paths
1. `POST /api/v1/auth/sync` with valid Bearer token + `{"email": "test@example.com"}` returns 200 and a `UserResponse` (id, email, role, clerk_user_id, created_at, updated_at)
2. Second call with same Clerk user ID returns 200 with the existing user (upsert — no duplicate)
3. Returned `clerk_user_id` matches the `sub` claim in the JWT

## Variations / Edge Cases
1. Missing `Authorization` header → 422 Unprocessable Entity
2. `Authorization: NotBearer <token>` → 401 Unauthorized
3. Expired or tampered JWT → 401 Unauthorized ("Token verification failed")
4. Missing `email` in request body → 422 Unprocessable Entity
5. Invalid email format → 422 Unprocessable Entity
6. Clerk JWKS endpoint unreachable → 503 Service Unavailable

## Environment Restrictions
- **Local/Dev**: All checks allowed (including creating test users)
- **Staging/QA**: Authenticated smoke checks allowed; use staging Clerk credentials
- **Production/Prod/Live**: Smoke-only by default — verify endpoint responds, do not create test users

## Failure Handling & Issue Triage
1. Record: environment, request headers (redact token), request body, response status, response body, reproduction steps
2. `gh issue list --search "auth sync"` for duplicates
3. Update existing or create: `gh issue create --title "QA: Auth sync — <symptom>" --label "qa,bug"`
