---
name: health
description: Use when the user runs /health or asks for the overall health of the project. Checks lint, tests, git state and config, reports findings, and fixes them only after the user approves.
---

# Project health check

## 1. Check (read-only — change nothing yet)

Run each check and note the result:

1. **Lint:** `uv run ruff check .`
2. **Tests:** `uv run pytest -q`
3. **Dependencies:** `uv sync --check` (is `uv.lock` in sync with `pyproject.toml`?)
4. **Conventions (CLAUDE.md):**
   - `print(` in `app/` → should be `logging`
   - functions without type hints in `app/`
   - each module in `app/` should have a matching test file in `tests/`
5. **Git:** `git status --porcelain` — uncommitted files, stray backups (`*.bak`, `*-bak`), `__pycache__` tracked by git
6. **Tooling:** `jq --version` works (the hooks need it); `.mcp.json` is valid JSON

## 2. Report

Print a short table:

| Check | Status | Detail |
|-------|--------|--------|

Use ✅ / ⚠️ / ❌. Under the table, give a numbered list of the fixes you propose,
one line each, with the file and the exact change.

End with one line: **healthy**, **needs attention**, or **broken**.

## 3. Ask before fixing

Use AskUserQuestion (multiSelect) so the user can pick which fixes to apply.
Do not edit anything until they answer.

## 4. Fix and re-check

- Apply only the fixes the user picked.
- Never touch `.env`, `uv.lock` (use `uv add` / `uv sync`) or `.claude/hooks/`.
- Never delete a file without showing it first.
- After fixing, rerun the checks from step 1 and show the updated table.
