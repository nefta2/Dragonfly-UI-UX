---
name: qa-app-users-dashboard
description: QA validation skill for the authenticated users dashboard. Covers auth guard, user table rendering, pagination display, UserButton, responsive column visibility, and error states.
user-invocable: false
context: fork
agent: qa-engineer
---

# QA: App Users Dashboard

## Feature
Protected users listing page. Route: `/users` (port 3000 locally). Requires authentication. Fetches paginated users from `GET /api/v1/users` and renders a table. Evidence: `apps/app/src/routes/_authenticated/users.tsx`, `apps/app/src/routes/_authenticated.tsx`.

## Preconditions
- Auth state: authenticated (valid Clerk session)
- Backend API must be running and reachable at `VITE_API_URL`
- At least one user must exist in the DB (the signed-in user is synced on load)

## Happy Paths
1. Page loads for authenticated users, no console errors
2. Header shows "Users" title, total user count, and `UserButton` (Clerk avatar/menu)
3. Users table renders with columns: Email, Role, Clerk ID (hidden on sm), Created (hidden on md)
4. Each table row shows correct data: email, role badge, truncated Clerk ID, formatted date
5. Role is displayed as a badge (rounded pill styling)

## Variations / Edge Cases
1. Unauthenticated access to `/users` redirects to `/sign-in`
2. Empty state: if no users returned, "No users found." message is shown
3. API error: if `/api/v1/users` returns non-200, error message displays ("Error: <status>")
4. Loading state: brief loading spinner/text shown before data arrives
5. Clerk ID column hidden at `md` breakpoint and below
6. Created column hidden at `lg` breakpoint and below
7. Clerk user sync: on first authenticated load, `POST /api/v1/auth/sync` is called (verify in network tab)

## Environment Restrictions
- **Local/Dev**: All checks allowed (smoke + authenticated)
- **Staging/QA**: Smoke + authenticated; do not create or delete users without approval
- **Production/Prod/Live**: Smoke-only by default — verify page loads and table renders, no data mutation

## Failure Handling & Issue Triage
1. Record: environment, URL, auth state, network requests (status codes for `/api/v1/users` and `/api/v1/auth/sync`), reproduction steps, expected, actual, screenshot
2. `gh issue list --search "users dashboard"` for duplicates
3. Update existing or create: `gh issue create --title "QA: Users dashboard — <symptom>" --label "qa,bug"`
