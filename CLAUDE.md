# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SQL2.AI is an AI-driven database development platform built on the principle: **Data models drive objects, not the reverse.** The platform prioritizes database-first development where schema is the source of truth.

## Architecture

**Monorepo:** NX workspace with npm workspaces
- **apps/api/** - FastAPI (Python 3.11) backend service
- **apps/app/** - Next.js 14 SaaS dashboard (Clerk auth, Radix UI, TanStack Query)
- **apps/site/** - Marketing site (Next.js)
- **libs/shared/** - Python shared utilities
- **packages/** - Publishable packages (sql2ai-mcp, sql2ai-sdk, sql2ai-cli)

## Common Commands

### Development
```bash
# API (FastAPI)
cd apps/api && uvicorn sql2ai_api.main:app --reload

# App (Next.js on port 3001)
npx nx serve @sql2ai/app

# Site
npx nx serve site
```

### Building
```bash
# App (production)
npm ci && npx nx build @sql2ai/app --configuration=production

# API Docker
docker build -f apps/api/Dockerfile -t sql2ai-api .
```

### Testing
```bash
# API tests
cd apps/api && pytest

# Single test file
cd apps/api && pytest tests/test_schemas.py -v

# App type checking
cd apps/app && npm run type-check
```

### Linting
```bash
# TypeScript/ESLint
npx nx lint @sql2ai/app

# Python (ruff)
cd apps/api && ruff check src/

# Python formatting
cd apps/api && ruff format src/
```

### Database Migrations
```bash
cd apps/api
alembic upgrade head           # Apply migrations
alembic revision --autogenerate -m "description"  # Create migration
```

## API Structure

The FastAPI app lives in `apps/api/src/sql2ai_api/`:
- `main.py` - Application entry point with lifespan management
- `config.py` - Settings using pydantic-settings
- `routers/` - API route handlers
- `models/` - SQLAlchemy ORM models
- `services/` - Business logic layer
- `middleware/auth.py` - Clerk JWT authentication

Public endpoints: `/`, `/health`, `/ready`, `/api/billing/pricing`
All other `/api/*` routes require Clerk JWT authentication.

## Key Technical Constraints

### Python/FastAPI
- All env vars use `SQL2AI_` prefix
- List env vars must be JSON format: `'["a","b"]'` (pydantic-settings requirement)
- Database URLs must use `postgresql+asyncpg://` scheme (not `postgres://`)
- Never use `metadata` as column name (SQLAlchemy reserved)
- Use async/await for all database operations

### Next.js
- Use Zod for runtime validation
- Server components by default
- Strict TypeScript (no `any`)

### SQL Generation
- Always prefer set-based operations over cursors
- Include transaction context comments in generated SQL
- Never generate ORM-first migrations

## Deployment (Render.com)

Services:
- **sql2ai-api** - Docker FastAPI at https://sql2ai-api.onrender.com
- **sql2ai-app** - Next.js at https://sql2ai-app.onrender.com
- **sql2ai-db** - PostgreSQL

Build notes:
- App build requires `npm ci --include=dev` (NX is in devDependencies)
- API start script transforms `DATABASE_URL` from `postgres://` to `postgresql+asyncpg://`
- Secrets must be set manually in Render dashboard (sync: false in render.yaml)

## Known Issues Reference

| Error | Fix |
|-------|-----|
| `SettingsError: error parsing value for field "CORS_ORIGINS"` | Use JSON array format, not comma-separated |
| `The asyncio extension requires an async driver` | Use `postgresql+asyncpg://` URL scheme |
| `Attribute name 'metadata' is reserved` | Rename column to `extra_data` |
| `./node_modules/.bin/nx: No such file` | Use `npm ci --include=dev` |

## Project Status

See `docs/PROJECT-STATUS.md` for current implementation state, deployment status, and next steps.

See `docs/IMPLEMENTATION-PLAN.md` for the full MVP implementation plan covering:
- MCP Server
- CLI Tool
- Frontend Application (Phase C)
- Authentication Layer (Phase B)
- Schema/Metadata Engine (Phase D)
- AI Features Integration (Phase A)
