---
paths:
  - "apps/app/src/**"
  - "apps/landing/src/**"
  - "packages/ui/src/**"
---
# Frontend Patterns

## TanStack Start (apps/app) — SSR First

Data fetching and business logic belong on the server. Use client-side execution only when unavoidable.

**Server-side (preferred):**
- `loader` functions in route files for all data dependencies
- `createServerFn` for mutations and form actions
- `getAuth()` from `@clerk/tanstack-react-start/server` inside loaders

**Client-side (justified cases only):**
- Browser-only APIs (clipboard, geolocation, WebSocket, localStorage)
- Purely presentational interactive state (open/close toggles, animations)
- Clerk hooks (`useAuth`, `useUser`) — these are client-only by design

Avoid `useEffect` + `fetch` for data that can be a loader. Avoid `useState` for data that belongs in URL search params or server state.

## Astro (apps/landing) — Astro Components First

Default to `.astro` components. Use React islands (`client:*`) only when:
- The component comes from `@workspace/ui` and requires React
- The component requires browser interactivity (event handlers, local state, effects)

Use the most conservative hydration directive available:
`client:visible` > `client:idle` > `client:load` > `client:only` (last resort)

## Shared UI (packages/ui)

- Import components directly: `import { Button } from "@workspace/ui/components/button"`
- Use `cn()` from `@workspace/ui/lib/utils` for conditional class merging
- Use CSS variable-based Tailwind tokens (`bg-background`, `text-foreground`) — no hardcoded hex values
- All interactive components must have keyboard navigation and visible focus indicators

## Component Conventions (React)

- Functional components only — no class components
- Explicit TypeScript props interfaces; extend native element props where applicable
- Co-locate component styles, types, and tests in the same directory for feature components
- Keep components under 150 lines; extract sub-components or hooks when they grow
