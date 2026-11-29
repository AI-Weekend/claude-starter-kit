# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is
expense-api is the sample app for the AI Weekend Claude Code workshop (README has the session
exercises). Some flaws in the app are **deliberate exercises**, for example storage living in
`app/main.py` instead of `app/storage.py`. Don't refactor or "fix" them unless asked.

## Stack
Python 3.12 · FastAPI · in-memory store · pytest · uv.

## Conventions
- Type-hint everything. Run `ruff check` first.
- Tests live in `tests/`; one file per module (`app/main.py` → `tests/test_main.py`).
- No `print` in lib code — use `logging`.

## Commands
- Run:   `uv run uvicorn app.main:app --reload` (docs at http://127.0.0.1:8000/docs)
- Test:  `uv run pytest -q`
- One test: `uv run pytest -q tests/test_main.py::test_total_sums_all_expenses` (or `-k <name>`)
- Lint:  `uv run ruff check .`

## Architecture
- `app/models.py` holds Pydantic models with `Field` constraints. `ExpenseIn` is the request
  model and `Expense` adds `id`. Routes return models, never raw dicts. Amounts are TRY floats.
- `app/main.py` holds both the routes and the storage: a module-level `_expenses` dict plus an
  `itertools.count` id counter. Routes go through `save_expense` / `list_expenses` /
  `get_expense` / `delete_expense` and never touch `_expenses` directly.
- State is global, so tests must use the `client` fixture (`tests/conftest.py`). It calls
  `reset_storage()`, which also resets ids to 1.
- Static routes like `/expenses/total` must be declared **above** `/expenses/{expense_id}`.
  Otherwise the static path gets parsed as an int and the request returns 422.
- To add an endpoint, follow the `add-endpoint` skill.

## Hooks (`.claude/settings.json`)
- `protect-secrets.sh` (PreToolUse on Edit/Write/Bash) blocks any file path or command containing
  `.env` or `secrets` as a **substring**. That includes `.env.example` and jq queries like
  `.env`. If it blocks you, drop that part of the command; don't work around it.
- `verify-on-stop.sh` (Stop) runs `uv run pytest -q` whenever `.py` files are dirty. Failing tests
  block the turn from ending.

## Do not touch
- `.env`, `uv.lock` (use `uv add`), `.claude/hooks/`.
