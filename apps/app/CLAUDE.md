# App (TanStack Start)

Authenticated web application at `apps/app/`. TanStack Start (SSR), React 19, Clerk auth, Tailwind v4, shared `@workspace/ui`.

## Core Principle: SSR First

**Always handle data fetching and logic server-side.** Client-side execution is only justified when:
- The feature requires browser-only APIs (geolocation, clipboard, localStorage, WebSocket)
- The interaction is purely presentational with no data dependency (animations, toggling UI state)
- Clerk auth hooks are required (`useAuth`, `useUser`) — these are client-only by design

Default pattern: use TanStack Start loader functions (`loader`) and server functions (`createServerFn`) for all data. Avoid `useEffect` + `fetch` patterns for data that can be loaded on the server.

```tsx
// Correct: data loaded server-side via loader
export const Route = createFileRoute('/users')({
  loader: async ({ context }) => {
    return await fetchUsers(context.token)
  },
  component: UsersPage,
})

// Wrong: fetching in useEffect when a loader would work
useEffect(() => { fetch('/api/users').then(...) }, [])
```

## Auth Pattern

- Route protection: use the `_authenticated` layout route (`apps/app/src/routes/_authenticated.tsx`)
- Clerk sync: on first authenticated render, `_authenticated.tsx` POSTs to `/api/v1/auth/sync` to upsert the user in the local DB
- Server-side token: use `getAuth()` from `@clerk/tanstack-react-start/server` inside loaders/server functions
- Client-side token: `getToken()` from `useAuth()` — only for client components that cannot use a loader

## Route Conventions

- File-based routing via TanStack Router (`routeTree.gen.ts` is auto-generated — never edit manually)
- Layout routes: prefix with `_` (e.g., `_authenticated.tsx`)
- Protected routes: nested under `_authenticated/`
- Run `pnpm --filter app typecheck` to regenerate route types after adding routes

## Dev

```bash
pnpm --filter app dev       # http://localhost:3000
pnpm --filter app build
pnpm --filter app typecheck
```

## Routes

| Path | File | Auth |
|------|------|------|
| `/` | `src/routes/index.tsx` | Public — redirects to `/users` if signed in |
| `/sign-in` | `src/routes/sign-in.tsx` | Public |
| `/users` | `src/routes/_authenticated/users.tsx` | Protected |
