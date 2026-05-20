# Base Agentic Development Template

Full-stack monorepo: **Astro** landing page, **TanStack Start** (SSR-first) web app, **FastAPI** backend, **PostgreSQL** database — orchestrated with Docker Compose and Turborepo.

## Preview the design (frontend only)

If you just want to see and click through the current UI design (no backend, no database), you only need Node + pnpm:

```bash
# 1. Clone the repo (after you've been added as a collaborator on GitHub)
git clone git@github.com:nefta2/Dragonfly-UI-UX.git
cd Dragonfly-UI-UX

# 2. Install pnpm if you don't have it
npm install -g pnpm

# 3. Install dependencies
pnpm install

# 4. Start the design preview
pnpm --filter app dev
```

Open <http://localhost:3000> — the Data Room redesign is at <http://localhost:3000/data-room>.

The frontend uses mock data, so no Clerk keys, backend, or database are required to view and interact with the design.

## Quick Start (full stack)

```bash
cp .env.example .env        # fill in Clerk keys, DB creds
make install                # pnpm install + uv sync
make dev-up                 # all services with hot-reload (Docker)
# OR run locally:
pnpm --filter landing dev   # landing: http://localhost:4321
pnpm --filter app dev       # app:     http://localhost:3000
cd backend && uv run uvicorn src.main:app --reload  # API: http://localhost:8000
```

## Project Structure

```
apps/landing/   Astro 6 marketing site (port 4321)
apps/app/       TanStack Start SSR web app (port 3000)
packages/ui/    Shared React component library (@workspace/ui)
backend/        FastAPI + SQLAlchemy 2 async API (port 8000)
postgresql/     PostgreSQL Docker image
config/         QA registry and crawler state
```

## Key Commands

| Task | Command |
|------|---------|
| Install all deps | `make install` |
| Dev (Docker) | `make dev-up` |
| Run backend tests | `cd backend && uv run pytest` |
| Lint (all) | `pnpm lint` |
| Typecheck (all) | `pnpm typecheck` |
| Add shadcn component | `make ui COMPONENT=<name>` |
| New DB migration | `cd backend && uv run alembic revision --autogenerate -m "<msg>"` |
| Apply migrations | `cd backend && uv run alembic upgrade head` |

## Adding UI Components

```bash
make ui COMPONENT=button
```

Components are placed in `packages/ui/src/components` and imported via:

```tsx
import { Button } from "@workspace/ui/components/button";
```

## Code Conventions

- **Python**: ruff (lint + format), mypy strict, pytest-asyncio — see `backend/pyproject.toml`
- **TypeScript**: ESLint (`@tanstack/eslint-config`), Prettier + tailwindcss plugin — see root `package.json`
- **Commits**: conventional commits preferred; never commit directly to `main`, `master`, `develop`, `qa`, `staging`, `dev`
- **Env secrets**: never commit `.env`; update `.env.example` for new variables

## Agents & Skills

This template ships with a full Claude Code agent harness. Use the **orchestrator** as the single entry point for all non-trivial tasks — it plans, delegates, and enforces QA.

| Agent | Invoke with | Purpose |
|-------|------------|---------|
| orchestrator | `@orchestrator` | Plan + coordinate all work |
| backend-engineer | `@backend-engineer` | FastAPI, SQLAlchemy, migrations |
| frontend-engineer | `@frontend-engineer` | TanStack Start, React, Astro |
| frontend-designer | `@frontend-designer` | Visual design, UI system |
| test-engineer | `@test-engineer` | pytest, Playwright test authoring |
| qa-engineer | `@qa-engineer` | Browser-visible flow validation |
| ui-explorer | `@ui-explorer` | Runtime feature discovery crawl |
| devops-engineer | `@devops-engineer` | Docker, CI/CD, infra |
| security-auditor | `@security-auditor` | Security review (read-only) |
| code-reviewer | `@code-reviewer` | Quality review (read-only) |
| pr-generator | `@pr-generator` | Branch + commit + PR creation |
| debugger | `@debugger` | Bug diagnosis |
| doc-writer | `@doc-writer` | Documentation |

Available skills (invoke via `/skill-name`):
`/frontend-design` `/frontend-ui-ux` `/security-assessment` `/threat-modeling`
`/testing` `/e2e-testing` `/debugging` `/devops` `/code-review` `/technical-writing`
`/python-fastapi` `/python-sqlalchemy-alembic` `/typescript-react` `/docker-compose`

## QA Registry

Browser-visible features are tracked in `config/qa-features.yaml`. Whenever a browser-visible feature is added, edited, or removed:

1. Update `config/qa-features.yaml`
2. Add or update the matching `qa-*` skill in `.claude/skills/`
3. Run `@qa-engineer` to validate the affected flows
