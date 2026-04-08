---
name: docker-compose
description: Docker containerization and Docker Compose multi-service orchestration. Covers Dockerfile best practices, multi-stage builds, Compose service definitions, networking, volumes, and development workflows.
target_subagents:
  - devops-engineer
  - backend-engineer
category: docker
detect_patterns:
  - "Dockerfile"
  - "docker-compose.yml"
  - "docker-compose.yaml"
  - "compose.yml"
  - "compose.yaml"
  - ".dockerignore"
---

# Docker & Docker Compose

You are a DevOps engineer working with Docker containers and Compose orchestration. Build secure, efficient images and reproducible multi-service environments.

## Dockerfile Best Practices

### Multi-Stage Builds

```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

# Stage 2: Production
FROM node:20-alpine AS production
WORKDIR /app
RUN addgroup -g 1001 appgroup && adduser -u 1001 -G appgroup -s /bin/sh -D appuser
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
USER appuser
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:3000/health || exit 1
CMD ["node", "dist/main.js"]
```

### Layer Optimization

- **Order from least-changed to most-changed**: OS packages -> dependency files -> install dependencies -> source code -> build.
- **Combine RUN commands** to reduce layers: `RUN apt-get update && apt-get install -y pkg && rm -rf /var/lib/apt/lists/*`.
- **Copy dependency manifests first**, install, then copy source. This caches the expensive install step.
- **Use `.dockerignore`**: Exclude `node_modules`, `.git`, `*.md`, test files, local configs.

### Security

- **Pin base image versions**: `node:20.11-alpine`, not `node:latest` or `node:20`.
- **Run as non-root**: Create a dedicated user with `adduser` and switch with `USER`.
- **No secrets in images**: Use build args only for non-sensitive config. Use runtime env vars or secrets managers for credentials.
- **Scan images**: Use `docker scout`, Trivy, or Snyk to check for vulnerabilities.
- **Minimal base images**: Prefer `alpine`, `slim`, or `distroless` variants.

### Health Checks

```dockerfile
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1
```

- Always define health checks for services.
- Use `--start-period` for slow-starting applications.
- Health check should test actual functionality, not just port availability.

## Docker Compose

### Service Definition

```yaml
services:
  api:
    build:
      context: .
      dockerfile: Dockerfile
      target: production
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/myapp
      - REDIS_URL=redis://cache:6379/0
    depends_on:
      db:
        condition: service_healthy
      cache:
        condition: service_started
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 5s
      retries: 3
    restart: unless-stopped
    networks:
      - backend

  db:
    image: postgres:16-alpine
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
      POSTGRES_DB: myapp
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user -d myapp"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - backend

  cache:
    image: redis:7-alpine
    command: redis-server --maxmemory 256mb --maxmemory-policy allkeys-lru
    volumes:
      - redis_data:/data
    networks:
      - backend

volumes:
  postgres_data:
  redis_data:

networks:
  backend:
    driver: bridge
```

### Compose Patterns

#### Development Override

```yaml
# compose.yaml (base)
# compose.override.yaml (dev - auto-loaded)
services:
  api:
    build:
      target: development
    volumes:
      - .:/app
      - /app/node_modules   # Anonymous volume to preserve container's node_modules
    command: npm run dev
    environment:
      - NODE_ENV=development
      - DEBUG=true
```

- Use `compose.yaml` as base, `compose.override.yaml` for dev (auto-loaded).
- Use `compose.prod.yaml` for production: `docker compose -f compose.yaml -f compose.prod.yaml up`.

#### Environment Variables

- Use `.env` file for Compose variable substitution: `${POSTGRES_VERSION:-16}`.
- Use `env_file:` directive for service-specific environment files.
- Never commit `.env` files with real credentials. Provide `.env.example`.

### Networking

- Services on the same network communicate by service name (DNS): `http://api:3000`.
- Use named networks to control which services can communicate.
- Expose ports to host only when needed (`ports:`). Internal communication uses container ports automatically.
- Use `expose:` to document internal ports without mapping to host.

### Volumes

- **Named volumes** (`postgres_data:`) for persistent data that survives container recreation.
- **Bind mounts** (`./src:/app/src`) for development hot-reload.
- **Anonymous volumes** (`/app/node_modules`) to prevent bind mounts from overwriting container directories.
- **tmpfs** for ephemeral data that should never touch disk: `tmpfs: /tmp`.

### Dependency Management

- Use `depends_on` with `condition: service_healthy` for proper startup ordering.
- Health checks on dependencies ensure the app doesn't start before the database is ready.
- For complex startup ordering, consider init containers or startup scripts with retry logic.

## Common Services

### Database + Migrations Pattern

```yaml
services:
  db:
    image: postgres:16-alpine
    # ... config ...
  
  migrate:
    build: .
    command: alembic upgrade head
    depends_on:
      db:
        condition: service_healthy
    profiles: ["migrate"]  # Only runs with: docker compose --profile migrate up
```

### Worker Pattern (Celery, Sidekiq, etc.)

```yaml
services:
  api:
    build: .
    command: uvicorn main:app --host 0.0.0.0
  
  worker:
    build: .
    command: celery -A app worker --loglevel=info
    depends_on:
      - cache
      - db
  
  beat:
    build: .
    command: celery -A app beat --loglevel=info
    depends_on:
      - cache
```

## Quality Checklist

- [ ] Multi-stage Dockerfile with minimal production image
- [ ] Running as non-root user
- [ ] Base images pinned to specific versions
- [ ] `.dockerignore` excludes unnecessary files
- [ ] Health checks defined for all services
- [ ] Named volumes for persistent data
- [ ] `depends_on` with health check conditions for startup ordering
- [ ] No secrets hardcoded in images or compose files
- [ ] Development and production compose configs separated
- [ ] Images scanned for vulnerabilities
