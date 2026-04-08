# UI Package (@workspace/ui)

Shared React component library at `packages/ui/`. Radix UI primitives, shadcn patterns, Tailwind v4, class-variance-authority.

## Adding Components

```bash
# From repo root — adds to packages/ui via shadcn
make ui COMPONENT=<name>
```

## Exports

Components are exported individually — consumers import exactly what they need:
```ts
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
```

## Component Conventions

- All components use `class-variance-authority` (`cva`) for variant definitions
- Use `cn()` from `src/lib/utils.ts` for conditional class merging
- Props must be typed with TypeScript; extend native HTML element props where appropriate
- Components are server-renderable by default — no `"use client"` unless the component uses browser-only APIs
- Avoid hardcoding colors — use Tailwind CSS variables (`bg-background`, `text-foreground`, etc.) defined in `src/styles/globals.css`

## Theming

Global CSS variables and dark mode tokens are in `src/styles/globals.css`. Import via:
```ts
import "@workspace/ui/globals.css"
```
