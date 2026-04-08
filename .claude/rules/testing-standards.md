---
paths:
  - "**/*.test.{ts,js,tsx}"
  - "**/*.spec.{ts,js,tsx}"
  - "backend/tests/**"
---
# Testing Standards

## General

- Test names describe the scenario: `test_create_user_returns_201`, `it("redirects to /users when signed in")`
- One assertion concept per test — split tests that verify multiple unrelated behaviors
- Tests must be deterministic: no `time.sleep()`, no depending on external network in unit tests

## Python (pytest)

- All tests are async (`pytest-asyncio`, `asyncio_mode = "auto"`)
- Use fixtures from `tests/conftest.py`: `client` (AsyncClient), `db_session` (rolled back per test)
- **Never mock the database** — tests hit the real test DB (`appdb_test`). Mocked DB tests have historically masked real migration failures
- Test files live in `backend/tests/<domain>/test_*.py`
- Use `pytest.mark.skip` only for environment/platform targeting (e.g., CI-only skips), never to skip a test because expected data is absent — that's a test failure, not a skip

## TypeScript (Playwright for E2E)

- Use `data-testid` attributes or ARIA roles for selectors — never CSS classes
- Each test sets up its own state via fixtures or API calls; no test depends on another's side effects
- Page objects for repeated navigation patterns
- **Never** use `.skip()` conditionally based on runtime data — assert the data exists

## Coverage

- Backend: `--cov=src --cov-report=term-missing` (configured in `pyproject.toml`)
- Target: ≥80% line coverage for service and repository layers
