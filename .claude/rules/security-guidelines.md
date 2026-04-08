---
paths:
  - "backend/src/auth/**"
  - "backend/src/core/**"
  - "apps/app/src/routes/_authenticated*"
---
# Security Guidelines

## Secrets & Environment

- All secrets live in `.env` (gitignored). Update `.env.example` for every new variable — with a description, never the real value
- Variables required: `SECRET_KEY` (strong random hex), `CLERK_SECRET_KEY`, `DATABASE_URL`, `VITE_CLERK_PUBLISHABLE_KEY`
- `VITE_*` variables are baked into the browser bundle at build time — never put server secrets in them

## Authentication

- Clerk JWT verification is in `backend/src/core/clerk.py::verify_clerk_token` — it fetches the JWKS from Clerk's issuer and validates the signature. Never bypass this check
- All protected API endpoints must use `Depends(get_current_user)` from `backend/src/auth/dependencies.py`
- The frontend `_authenticated` layout route handles client-side redirect on sign-out, but server-side auth enforcement is always in the API

## Passwords

- Never store plaintext passwords — use `hash_password()` from `backend/src/core/security.py` (bcrypt)
- Never log or return password fields in API responses
- `UserCreate.password` has `min_length=8` — do not lower this constraint

## CORS

- CORS origins are an explicit allowlist in `Settings.cors_origins` — never set `allow_origins=["*"]` in production
- `allow_credentials=True` is set — wildcard origins are forbidden by the spec when credentials are enabled

## Input Validation

- All API input goes through Pydantic schemas — never access `request.body()` directly in route handlers
- Validate UUIDs, email addresses, and enum values at the schema layer (already done via Pydantic types and `EmailStr`)

## SQL

- Use SQLAlchemy ORM / parameterized queries exclusively — no raw string interpolation into SQL
