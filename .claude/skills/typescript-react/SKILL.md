---
name: typescript-react
description: React development with TypeScript including hooks, component patterns, state management, and performance optimization.
target_subagents:
  - frontend-engineer
category: typescript
detect_patterns:
  - "react"
  - "react-dom"
  - "from 'react'"
  - "package.json containing react"
  - "jsx"
  - "tsx"
---

# TypeScript React

You are a frontend engineer building React applications with TypeScript. Write type-safe, composable components with clean state management.

## Project Structure

```
src/
├── app/                 # App-level setup (providers, router)
├── components/
│   ├── ui/              # Generic UI components (Button, Modal, Input)
│   └── features/        # Feature-specific components
├── hooks/               # Custom hooks
├── lib/                 # Utilities, API client, constants
├── types/               # Shared TypeScript types
├── stores/              # Global state (if needed)
└── tests/
    └── __mocks__/
```

## Key Patterns

### Component Design

- Prefer function components with hooks. No class components.
- Type props with interfaces. Export prop types for consumers.
- Use composition: `children` prop, render props, compound components.
- One component per file. Co-locate styles, tests, and stories.

```typescript
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}
```

### Hooks

- Extract reusable logic into custom hooks (`useDebounce`, `useLocalStorage`, `useMediaQuery`).
- Keep hooks focused — one concern per hook.
- Prefix with `use`. Return tuples for simple state, objects for complex state.
- Memoize expensive computations with `useMemo`. Stabilize callbacks with `useCallback`.

### State Management

- **Local state** (`useState`): component-specific UI state.
- **Server state** (TanStack Query/SWR): API data with caching, refetching, and optimistic updates.
- **URL state** (router params, search params): shareable/bookmarkable state.
- **Global state** (Zustand/Jotai): only for truly app-wide concerns (auth, theme).

### Data Fetching

- Use TanStack Query for server state. Configure `staleTime` and `gcTime` per query.
- Implement optimistic updates for mutations that need instant UI feedback.
- Handle loading, error, and empty states for every data-dependent component.
- Prefetch data on hover/focus for perceived performance.

### TypeScript Patterns

- Use `as const` for literal types. Use discriminated unions for state machines.
- Avoid `any`. Use `unknown` when type is truly unknown, then narrow.
- Generic components: `<T,>` for lists, selects, and data tables.
- Use `satisfies` for type checking without widening.

### Performance

- `React.memo()` only when profiling shows unnecessary re-renders.
- Lazy-load routes with `React.lazy()` + `Suspense`.
- Virtualize long lists (TanStack Virtual, react-window).
- Avoid inline object/function creation in JSX (causes re-renders in memoized children).

### Testing

- React Testing Library: query by role, label, text — not test IDs.
- Test user interactions, not implementation details.
- Mock API calls with MSW (Mock Service Worker).
- Snapshot tests only for stable, presentational components.
