# syntax=docker/dockerfile:1
# Build context: repo root
# Usage: docker build -f apps/app/Dockerfile -t app .

# ---- Pruner: extract only files needed for this app ----
FROM node:22-alpine AS pruner
WORKDIR /app
RUN npm install -g turbo@^2
COPY . .
RUN turbo prune app --docker

# ---- Installer: install pruned dependencies (cached layer) ----
FROM node:22-alpine AS installer
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate
COPY --from=pruner /app/out/json/ .
COPY --from=pruner /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
RUN pnpm install --frozen-lockfile

# ---- Builder: compile the app ----
FROM node:22-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate
COPY --from=installer /app/ .
COPY --from=pruner /app/out/full/ .
# Bake public env vars into the Vite bundle at build time
ARG VITE_API_URL
ARG VITE_CLERK_PUBLISHABLE_KEY
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_CLERK_PUBLISHABLE_KEY=$VITE_CLERK_PUBLISHABLE_KEY
RUN pnpm exec turbo build --filter=app

# ---- Runner: serve with Node.js (Nitro output) ----
FROM node:22-alpine AS runner
WORKDIR /app
RUN addgroup -S app && adduser -S -G app app
COPY --from=builder --chown=app:app /app/apps/app/.output ./.output
USER app
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
