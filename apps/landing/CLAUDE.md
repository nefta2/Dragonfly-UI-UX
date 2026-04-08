# Landing App (Astro)

Marketing site at `apps/landing/`. Astro 6, React 19 islands, Tailwind v4, shared `@workspace/ui`.

## Core Principle: Astro Components First

**Always prefer `.astro` components over React islands.** React islands (`.tsx` with `client:*` directives) are only justified when:
- Using a shared `@workspace/ui` component that is React-only
- The component requires browser interactivity (event handlers, local state, effects)
- The component uses a React hook

Static markup, layouts, content sections, and structural components must be `.astro` files.

```astro
<!-- Correct: static nav is an Astro component -->
<nav>...</nav>

<!-- Correct: interactive button from shared lib uses client:load -->
<Button client:load variant="ghost">Sign in</Button>

<!-- Wrong: wrapping static content in a React component just to use JSX -->
```

## Hydration Strategy

Choose the most conservative `client:*` directive that works:

| Directive | When to use |
|-----------|------------|
| `client:load` | Immediately interactive (nav buttons, forms above the fold) |
| `client:idle` | Interactive but not critical (below-fold widgets) |
| `client:visible` | Only interactive when scrolled into view |
| `client:only` | Avoid unless component cannot render on server at all |

## Shared UI Components

Import from `@workspace/ui/components/*`. These are React components — wrap in `client:load` (or appropriate directive) only when interactivity is needed. For purely decorative use, render server-side via `client:only="react"` if the component doesn't support static rendering.

## Dev

```bash
pnpm --filter landing dev   # http://localhost:4321
pnpm --filter landing build
pnpm --filter landing typecheck
```

## Routes

| Path | File | Purpose |
|------|------|---------|
| `/` | `src/pages/index.astro` | Marketing home |
| `/design-system/components` | `src/pages/design-system/components.astro` | UI component showcase (design system) |
