# AGENTS.md

## Project Overview

Code Snippets Manager — single-user web app with REST API for future MCP/skill integration. TypeScript + Hono + Drizzle ORM supporting SQLite (default) and MySQL.

## Commands

```bash
npm install          # install dependencies
npm run dev          # start dev server with hot reload (tsx watch)
npm run build        # compile TypeScript to dist/
npm run start        # run production build
npm run typecheck    # type-check without emitting
npm run lint         # eslint (not yet configured)
npm run db:generate  # generate Drizzle migrations
npm run db:migrate   # run migrations
npm run db:push      # push schema directly to DB
npm run db:studio    # open Drizzle Studio
```

## Project Structure

```
src/
  index.ts           # entry point — Hono server, routes, static HTML
  db/
    schema.ts        # Drizzle table definitions (SQLite + MySQL)
    index.ts         # DB init, typed CRUD helpers (getAllSnippets, createSnippet, etc.)
  middleware/
    auth.ts          # session token creation/validation, password hashing
  routes/
    snippets.ts      # REST endpoints: GET/POST/PUT/DELETE /api/snippets
    auth.ts          # login/logout/status/setup endpoints
public/
  index.html         # SPA frontend — Tailwind, highlight.js, vanilla JS
```

## Architecture

- **Database**: Drizzle ORM with dual dialect. `src/db/index.ts` exports typed wrapper functions (`getAllSnippets`, `createSnippet`, etc.) that branch on `DB_TYPE` env var. The schema in `schema.ts` defines both `snippetsSqlite` and `snippetsMysql` tables.
- **Auth**: Single-user session-based. Password hash stored in `ADMIN_PASSWORD_HASH` env var. Session is a base64-encoded token in an httpOnly cookie (24h expiry). No user table.
- **Frontend**: Single `public/index.html` served at `/`. Vanilla JS, no build step. Uses Tailwind CDN and highlight.js for syntax highlighting.
- **API**: RESTful JSON at `/api/snippets` and `/api/auth`. All snippet mutations require auth; reads are public.

## Environment

Required `.env` file (see `.env.example`):

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_TYPE` | `sqlite` or `mysql` | `sqlite` |
| `DB_URL` | DB file path or connection string | `./data/snippets.db` |
| `ADMIN_PASSWORD_HASH` | bcrypt hash of admin password | (required) |
| `PORT` | Server port | `3000` |

Generate password hash:
```bash
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('your-password', 10).then(console.log)"
```

## Conventions

- ESM (`"type": "module"` in package.json). All imports use `.js` extension.
- Drizzle ORM: use the typed wrapper functions in `src/db/index.ts` — do not call `db.select()` directly from routes (union type issues).
- Session cookie name: `session`. Use `cookie` package (default import, not named exports).
- Timestamps are Unix seconds (not milliseconds) in the database.
- No test framework configured yet.

## Database Gotchas

- SQLite stores timestamps as integers (Unix seconds). The `createdAt`/`updatedAt` fields use `mode: 'number'`.
- MySQL does not support `.returning()` — the wrapper functions in `src/db/index.ts` handle this with a follow-up SELECT.
- The `data/` directory is gitignored. Create it manually before first run: `mkdir -p data`.

## MCP/Skill Integration Notes

The REST API is designed for LLM tool consumption:
- **Read endpoints** (`GET /api/snippets`, `GET /api/snippets/:id`) require no auth
- **Write endpoints** require session cookie from `POST /api/auth/login`
- **Search**: `GET /api/snippets?search=term` searches title, description, and code
- All responses are JSON. Snippet format: `{ id, title, description, code, language, createdAt, updatedAt }`

## Git

- Conventional commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`
- Do not commit secrets, `.env` files, `data/`, or `node_modules/`.
