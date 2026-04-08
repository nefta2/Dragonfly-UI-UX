.PHONY: install install-frontend install-backend \
        up up-d down build logs logs-backend logs-app logs-landing logs-db ps \
        dev-up dev-up-d dev-down dev-logs \
        ui clean help

.DEFAULT_GOAL := help

# ──────────────────────────────────────────────
#  Install (local development, outside Docker)
# ──────────────────────────────────────────────

install: install-frontend install-backend ## Install all dependencies locally

install-frontend: ## Install Node.js dependencies (pnpm workspaces)
	pnpm install

install-backend: ## Install Python dependencies (uv)
	cd backend && uv sync

dev-landing: ## Start landing page locally (port 4321)
	pnpm --filter landing dev

dev-app: ## Start web app locally (port 3000)
	pnpm --filter app dev

# ──────────────────────────────────────────────
#  Docker Compose
# ──────────────────────────────────────────────

up: ## Build images and start all services — production mode (foreground)
	docker compose up --build

up-d: ## Build images and start all services — production mode (detached)
	docker compose up --build -d

down: ## Stop and remove all containers (production)
	docker compose down

dev-up: ## Start all services with hot-reload (foreground)
	docker compose -f docker-compose.dev.yml up --build

dev-up-d: ## Start all services with hot-reload (detached)
	docker compose -f docker-compose.dev.yml up --build -d

dev-down: ## Stop hot-reload dev containers
	docker compose -f docker-compose.dev.yml down

dev-logs: ## Follow logs for all dev services
	docker compose -f docker-compose.dev.yml logs -f

build: ## Build (or rebuild) all Docker images
	docker compose build

ps: ## Show status of running services
	docker compose ps

# ──────────────────────────────────────────────
#  Logs
# ──────────────────────────────────────────────

logs: ## Follow logs for all services
	docker compose logs -f

logs-backend: ## Follow backend logs
	docker compose logs -f backend

logs-app: ## Follow app logs
	docker compose logs -f app

logs-landing: ## Follow landing page logs
	docker compose logs -f landing

logs-db: ## Follow PostgreSQL logs
	docker compose logs -f postgresql

# ──────────────────────────────────────────────
#  UI Components (shadcn)
# ──────────────────────────────────────────────

ui: ## Add a shadcn component to packages/ui  (usage: make ui COMPONENT=button)
ifndef COMPONENT
	$(error COMPONENT is required — usage: make ui COMPONENT=button)
endif
	cd apps/app && pnpm dlx shadcn@latest add $(COMPONENT)

# ──────────────────────────────────────────────
#  Utilities
# ──────────────────────────────────────────────

clean: ## Remove build artifacts and installed dependencies
	docker compose down -v --remove-orphans 2>/dev/null || true
	find . -name "node_modules" -type d -not -path "*/.git/*" -prune -exec rm -rf {} +
	find . -name ".output"      -type d -not -path "*/.git/*" -prune -exec rm -rf {} +
	find . -name "dist"         -type d -not -path "*/.git/*" -prune -exec rm -rf {} +
	rm -rf backend/.venv

# ──────────────────────────────────────────────
#  Help
# ──────────────────────────────────────────────

help: ## Show available make targets
	@echo ""
	@echo "Usage: make <target>"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'
	@echo ""
