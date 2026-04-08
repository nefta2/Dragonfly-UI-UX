---
name: qa-app-home-unauthenticated
description: QA validation skill for the TanStack app home page (unauthenticated state). Covers welcome screen, sign-in CTA, and auth-based redirect for authenticated users.
user-invocable: false
context: fork
agent: qa-engineer
---

# QA: App Home (Unauthenticated)

## Feature
Home route of the TanStack Start web app. Route: `/` (port 3000 locally). Shows welcome message and sign-in button for unauthenticated users; redirects to `/users` for authenticated users. Evidence: `apps/app/src/routes/index.tsx`.

## Preconditions
- Auth state: anonymous (signed out)
- No seed data needed
- App service must be running (Docker: port 3000, or `pnpm --filter app dev`)

## Happy Paths
1. Page loads with HTTP 200, no console errors
2. "Welcome" heading is visible
3. "Sign in to access the dashboard." subtext is visible
4. "Sign in" button is visible and navigates to `/sign-in` on click
5. No authenticated UI elements (UserButton, nav) are visible

## Variations / Edge Cases
1. Authenticated user visiting `/` is redirected to `/users` without seeing the welcome screen
2. Page renders correctly at 375px (mobile) viewport
3. Sign-in button is keyboard-accessible

## Environment Restrictions
- **Local/Dev**: All checks allowed
- **Staging/QA**: Smoke checks only
- **Production/Prod/Live**: Smoke-only by default

## Failure Handling & Issue Triage
1. Record: environment, URL, auth state, reproduction steps, expected, actual, screenshot
2. `gh issue list --search "app home unauthenticated"` for duplicates
3. Update existing or create: `gh issue create --title "QA: App home — <symptom>" --label "qa,bug"`
