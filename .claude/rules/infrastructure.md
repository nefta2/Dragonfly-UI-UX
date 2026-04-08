---
paths:
  - "**/Dockerfile*"
  - "**/docker-compose*.yml"
  - "Makefile"
---
# Infrastructure

## Docker Compose

- **Dev**: `docker-compose.dev.yml` — hot-reload, volume mounts for source
- **Prod**: `docker-compose.yml` — built images, no volume mounts
- All services reference env vars from `.env` — never hardcode credentials in Compose files
- DB service uses `healthcheck` + `depends_on: condition: service_healthy` to ensure ordering

## Dockerfiles

- Multi-stage builds with named stages: `development`, `production` (backend), `pruner`/`installer`/`builder`/`runner` (frontend)
- Production stages run as non-root users (`appuser`/`app`)
- `uv sync --no-dev` in production Python stage — no dev dependencies in images
- `pnpm install --frozen-lockfile` in installer stage — reproducible installs

## Turbo

- `turbo.json` defines pipeline tasks: `build`, `lint`, `format`, `typecheck`, `dev`
- `dependsOn: ["^build"]` means workspace dependencies build before their consumers
- Run workspace-scoped commands: `pnpm --filter <app-name> <script>`
- Run all: `pnpm build` / `pnpm lint` / `pnpm typecheck` from repo root

## Makefile

See `Makefile` for all available targets (`make help`). Use `make` targets for common operations rather than raw Docker commands — they encode the correct compose file and flags.

## Protected Branches

Never push directly to: `main`, `master`, `develop`, `qa`, `staging`, `dev`. All changes via pull requests.
