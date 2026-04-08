---
name: qa-landing-component-showcase
description: QA validation skill for the /dev/components showcase page. Covers component rendering, interactivity of React islands, and visual correctness of all UI library components.
user-invocable: false
context: fork
agent: qa-engineer
---

# QA: Landing Component Showcase

## Feature
Developer UI showcase at `apps/landing`. Route: `/dev/components` (port 4321 locally). Displays all `@workspace/ui` components grouped by atoms, molecules, organisms. Evidence: `apps/landing/src/pages/dev/components.astro`, `apps/landing/src/components/dev/`.

## Preconditions
- Auth state: anonymous (no login required)
- No seed data needed
- Landing service must be running

## Happy Paths
1. Page loads with HTTP 200, no console errors
2. Atom components visible: Badge, Button, Checkbox, Input, Label, RadioGroup, Separator, Skeleton, Switch, Textarea, Tooltip
3. Molecule components visible: Avatar, Card, Field, Select
4. Organism components visible: Dialog, Sheet, Sonner (toast)
5. Each section has a heading label identifying the component name

## Variations / Edge Cases
1. **Tooltip**: hovering/focusing the trigger element shows the tooltip popover
2. **RadioGroup**: clicking options changes selection state
3. **Dialog**: clicking trigger opens dialog; clicking close/overlay dismisses it
4. **Sheet**: clicking trigger opens sheet panel; close button dismisses it
5. **Sonner**: clicking the demo trigger shows a toast notification that auto-dismisses
6. **Select**: clicking the select trigger opens the dropdown and selection updates the display
7. **Avatar**: avatar image loads or fallback initials render
8. **Skeleton**: skeleton placeholder renders with correct dimensions

## Environment Restrictions
- **Local/Dev**: All checks allowed
- **Staging/QA**: Smoke checks only
- **Production/Prod/Live**: Smoke-only by default

## Failure Handling & Issue Triage
1. Record: environment, URL, component name, reproduction steps, expected, actual, screenshot
2. `gh issue list --search "component showcase <component-name>"` for duplicates
3. Update existing or create: `gh issue create --title "QA: Component showcase — <component> <symptom>" --label "qa,bug"`
