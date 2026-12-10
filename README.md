# Portfolio Monorepo

A full-stack portfolio website with an admin panel, built as a pnpm monorepo.

## Project structure

```
frontend/
  portfolio/   Public-facing portfolio site (React + Vite + Tailwind)
  admin/       Admin panel — JWT-protected (React + Vite + Tailwind)
backend/
  api-server/  Express.js REST API
lib/
  db/          Drizzle ORM database layer (PostgreSQL)
  api-spec/    OpenAPI spec (openapi.yaml) — source of truth for the API contract
  api-zod/     Zod schemas generated from the OpenAPI spec
  api-client-react/  React Query hooks generated from the OpenAPI spec
docker-compose.yml   Orchestrates all three services
run.sh               Convenience wrapper around docker compose up --build
```

## Running with Docker Compose

```bash
chmod +x run.sh
./run.sh                # build images and start everything
./run.sh --no-build     # skip rebuild, use cached images
./run.sh portfolio      # start a single service
```

Services exposed:
| Service   | Port | URL                    |
|-----------|------|------------------------|
| portfolio | 5173 | http://localhost:5173  |
| admin     | 5174 | http://localhost:5174  |
| backend   | 3000 | http://localhost:3000  |

## Running without Docker (pnpm workspace)

```bash
pnpm install

# Each in a separate terminal:
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/portfolio run dev
PORT=5174 BASE_PATH=/admin/ pnpm --filter @workspace/admin run dev
PORT=3000 pnpm --filter @workspace/api-server run dev
```

## Environment variables

Copy `.env.example` to `.env` at the project root (loaded by docker-compose automatically).

| Variable             | Where    | Required | Description |
|----------------------|----------|----------|-------------|
| `DATABASE_URL`       | backend  | Yes      | PostgreSQL connection string (Neon in production, keep `?sslmode=require`). |
| `SESSION_SECRET`     | backend  | Yes      | Secret for JWT signing (admin login). |
| `ADMIN_USERNAME`     | backend  | Yes      | Admin panel username. |
| `ADMIN_PASSWORD`     | backend  | Yes      | Admin panel password. |
| `OPENROUTER_API_KEY` | backend  | No       | Enables the portfolio AI assistant. Without it, `/api/portfolio/chat` returns 503. |
| `OPENROUTER_MODEL`   | backend  | No       | Model used by the assistant. Defaults to `openrouter/free` (OpenRouter picks an available free model). |
| `CORS_ORIGIN`        | backend  | Prod     | Site origins allowed to call the API, comma-separated (e.g. `https://you.dev,https://www.you.dev`). Empty = all origins (local dev). |
| `VITE_API_URL`       | frontend build | Prod | Public URL of the API (e.g. `https://api.you.dev`). Empty = same origin (`/api/...`). |

### AI assistant

The chat widget answers visitor questions using only the portfolio content stored
in the database, through the OpenRouter chat completions API. All sections are
serialized into the system prompt on every request — no embeddings or vector
search, since the whole portfolio is a few thousand tokens and fits comfortably
in context.

If an answer isn't present in that data, the model replies with a fixed refusal
sentence (French or English, matching the visitor's language) rather than
guessing. Requests are rate limited to 8 per minute per IP.

## Deployment

Frontend (static site) and API on Render, database on Neon, chat through OpenRouter.
Both Render services are defined in `render.yaml`.
Step-by-step guide: [DEPLOY.md](./DEPLOY.md).

## Database

Uses Drizzle ORM with PostgreSQL. Schema in `lib/db/src/schema/`.

```bash
pnpm --filter @workspace/db run push      # push schema to DB
pnpm --filter @workspace/db run migrate   # run migrations
```

## API spec → code generation

Edit `lib/api-spec/openapi.yaml`, then regenerate:

```bash
pnpm --filter @workspace/api-spec run generate
```

This updates Zod schemas in `lib/api-zod/src/` and React Query hooks in `lib/api-client-react/src/`.

## Design

- **Theme:** Dark, near-black background (`#0A0A0B`) with muted amber accent. Admin panel matches this palette.
- **Typography:** Inter (sans) + JetBrains Mono.
- **Corners:** Sharp (0.25 rem radius).

## User preferences

_No preferences recorded yet._
