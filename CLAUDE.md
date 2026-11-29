# CLAUDE.md — expense-api

## Stack
Node 20 · TypeScript · Express · Zod · in-memory store · node:test · npm.

Scripts and dependencies: @package.json

## Conventions
- No `any`. Run `npm run lint` and `npm run typecheck` before you finish.
- Relative imports keep the `.ts` extension; use `import type` for types.
- No `console` in `app/` or `mcp/` — use `app/logger.ts`.

## Commands
- Run:       `npm run dev`
- Test:      `npm test`
- Lint:      `npm run lint`
- Typecheck: `npm run typecheck`

## Do not touch
- `.env`
- `package-lock.json` by hand (use `npm install <pkg>`).
- `.claude/hooks/`, unless the user explicitly asks you to change a hook.
