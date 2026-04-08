---
name: qa-app-sign-in
description: QA validation skill for the Clerk sign-in page. Covers widget rendering, successful authentication flow, error handling, and post-login redirect.
user-invocable: false
context: fork
agent: qa-engineer
---

# QA: App Sign-In

## Feature
Sign-in route of the TanStack Start app. Route: `/sign-in` (port 3000 locally). Renders the Clerk `<SignIn>` widget with hash routing. Evidence: `apps/app/src/routes/sign-in.tsx`, `apps/app/src/routes/__root.tsx` (ClerkProvider).

## Preconditions
- Auth state: anonymous (signed out)
- `VITE_CLERK_PUBLISHABLE_KEY` must be set in the environment
- App service must be running
- Test Clerk account credentials available (for authenticated happy path)

## Happy Paths
1. Page loads with HTTP 200, no console errors
2. Clerk `SignIn` widget renders (email input visible)
3. Valid test credentials authenticate successfully
4. After sign-in, user is redirected to `/users`
5. Clerk sync POST to `/api/v1/auth/sync` succeeds (check network — 200 response)

## Variations / Edge Cases
1. Invalid email/password combination shows Clerk error message within the widget
2. Empty form submission shows validation errors without page reload
3. Clicking "Sign in" button with no input shows validation state
4. Page is accessible to keyboard-only navigation (focus moves into widget)
5. Already-authenticated user visiting `/sign-in` — Clerk typically redirects; verify no error state

## Environment Restrictions
- **Local/Dev**: All checks allowed (including authentication)
- **Staging/QA**: Smoke + authenticated; use staging Clerk credentials
- **Production/Prod/Live**: Smoke-only by default (verify widget renders; do not attempt real auth)

## Credential Management
- Store test credentials in macOS Keychain: `security add-internet-password -a <email> -s <clerk-domain> -w <password>`
- Retrieve: `security find-internet-password -a <email> -s <clerk-domain> -w`
- Never store credentials in plain text or committed files

## Failure Handling & Issue Triage
1. Record: environment, URL, Clerk key prefix (`pk_test_*` vs `pk_live_*`), reproduction steps, expected, actual, screenshot/network trace
2. `gh issue list --search "sign-in clerk"` for duplicates
3. Update existing or create: `gh issue create --title "QA: Sign-in — <symptom>" --label "qa,bug"`
