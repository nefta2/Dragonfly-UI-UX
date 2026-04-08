# Code Style

## Naming

- **TypeScript**: `camelCase` functions/variables, `PascalCase` components/classes/types, `SCREAMING_SNAKE_CASE` constants
- **Python**: `snake_case` functions/variables/modules, `PascalCase` classes, `SCREAMING_SNAKE_CASE` module-level constants
- File names mirror their primary export: `UserService` → `user_service.py`, `UserCard` → `UserCard.tsx`

## Error Handling

- Never silence errors with empty `catch` blocks or bare `except: pass`
- Python: raise typed exceptions from `src/core/exceptions.py`; let FastAPI exception handlers format responses
- TypeScript: propagate errors to boundaries; use `error instanceof Error` checks before accessing `.message`
- Log errors with context (request ID, user ID where available) — never log raw passwords, tokens, or PII

## General

- No `console.log` / `print()` left in committed code (use structured logging)
- No commented-out code blocks — delete unused code; git history preserves it
- Functions do one thing. If a function name contains "and", split it
- Keep files under 300 lines; split by responsibility, not arbitrarily
