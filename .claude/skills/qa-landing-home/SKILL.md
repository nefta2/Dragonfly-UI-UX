---
name: qa-landing-home
description: QA validation skill for the Astro landing home page. Covers page load, navigation links, hero content, and responsive rendering.
user-invocable: false
context: fork
agent: qa-engineer
---

# QA: Landing Home Page

## Feature
Marketing landing page at `apps/landing`. Route: `/` (port 4321 locally). Built with Astro — static HTML with React islands for interactive buttons. Evidence: `apps/landing/src/pages/index.astro`.

## Preconditions
- Auth state: anonymous (no login required)
- No seed data needed
- Landing service must be running (Docker: port 4321, or `pnpm --filter landing dev`)

## Happy Paths
1. Page loads with HTTP 200, no console errors
2. Navigation bar contains the Intech logo and a "Sign in" button
3. "Sign in" button in nav links to the app's `/sign-in` route
4. Hero section displays heading "Build production apps, faster" and subheading text
5. "UI Library" CTA button links to `/dev/components`
6. Feature grid below hero renders at least one feature card

## Variations / Edge Cases
1. Page renders correctly at 375px (mobile) viewport — nav and hero stack vertically
2. Page renders correctly at 1280px (desktop) viewport
3. "Sign in →" button is keyboard-focusable and activatable
4. No broken images (logo `intech-logo.png` loads)

## Environment Restrictions
- **Local/Dev**: All checks allowed
- **Staging/QA**: Smoke checks only (no data creation)
- **Production/Prod/Live**: Smoke-only by default; broader coverage requires explicit user approval

## Failure Handling & Issue Triage
1. Record: environment, URL, reproduction steps, expected behaviour, actual behaviour, screenshot
2. Run `gh issue list --search "landing home <keywords>"` to check for duplicates
3. If duplicate found: update with new evidence and current date
4. If no duplicate: `gh issue create --title "QA: Landing home — <symptom>" --label "qa,bug"`
