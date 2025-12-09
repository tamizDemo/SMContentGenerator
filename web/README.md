# LinkedIn Content Lab

Production-ready LinkedIn content workflow built on Next.js. Phase 1 covers idea generation, history, and scheduling. Phase 2 introduces carousel templates, a lightweight job runner, and LinkedIn posting hooks so the project can graduate to Render/Railway/Fly/Vercel with minimal changes.

## Stack

- **Frontend**: Next.js App Router (TypeScript), Tailwind CSS v4, lightweight shadcn-style UI primitives
- **Backend**: Next.js API routes + modular services (`ai`, `scheduler`, `linkedin`, `carousel`)
- **Database**: PostgreSQL via Prisma ORM (`generated_posts`, `scheduled_posts`, `carousel_templates`, `carousel_drafts`, `users`)
- **AI**: OpenAI Responses API behind `services/ai.ts` with deterministic fallback when no key is provided
- **Scheduling & Integrations**: Server-side job runner endpoint (`POST /api/jobs/run`) that processes due posts and mocks LinkedIn publishing via `services/linkedin.ts`

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.example .env.local
# Update DATABASE_URL, OPENAI_API_KEY, LINKEDIN_* values

# 3. Generate Prisma client & run migrations
database_url=postgres://user:pass@host:5432/db \
  DATABASE_URL=$database_url npm run db:migrate
npm run db:seed

# 4. Start the app (requires DATABASE_URL to be set)
DATABASE_URL=$database_url npm run dev
```

> **Note:** Prisma loads `DATABASE_URL` at runtime. Use a local Postgres instance (e.g. `docker compose` or Supabase). When running scripts such as `npm run lint` or `npm run dev`, pass `DATABASE_URL=…` in the environment.

## Environment variables

| Name | Description |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (required) |
| `OPENAI_API_KEY` | Optional — enables real LLM calls for post generation |
| `OPENAI_MODEL` | Optional, defaults to `gpt-4.1-mini` |
| `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET` | Reserved for future OAuth integration |
| `LINKEDIN_ACCESS_TOKEN` | Optional — unlocks `postToLinkedIn` real calls |

## Database schema

Prisma models map to the required roadmap tables:

- `GeneratedPost`: stores structured ideas (`ideas`, `hashtags`, `imageSuggestions` JSONB)
- `ScheduledPost`: queue with `scheduledTime`, `status`, `platform`, `platformPostId`
- `CarouselTemplate`: JSON schema describing slide layouts
- `CarouselDraft`: output from `generate-carousel`
- `User`: placeholder for future auth flows

Migrations live in `prisma/migrations/0001_init`. Run `npm run db:migrate` to keep Postgres in sync.

## API surface (Phase 1 + Phase 2)

```bash
# Generate posts
curl -X POST http://localhost:3000/api/generate-posts \
  -H "Content-Type: application/json" \
  -d '{"topic":"How to build RAG systems","tone":"professional","targetAudience":"data scientists","length":"medium"}'

# Fetch paginated history
curl "http://localhost:3000/api/history?page=1&pageSize=10"

# Schedule a LinkedIn post attempt
curl -X POST http://localhost:3000/api/schedule-post \
  -H "Content-Type: application/json" \
  -d '{"generatedPostId":"<uuid>","ideaIndex":0,"scheduledTime":"2025-12-10T10:30:00Z","platform":"linkedin"}'

# Transform a generated post into a carousel
curl -X POST http://localhost:3000/api/generate-carousel \
  -H "Content-Type: application/json" \
  -d '{"generatedPostId":"<uuid>","templateId":"<uuid>"}'

# Run the lightweight job runner (processes due scheduled posts)
curl -X POST http://localhost:3000/api/jobs/run
```

All endpoints validate input with Zod (see `src/lib/validators.ts`) and store state through Prisma. The frontend pages consume these APIs via `fetch` or direct Prisma calls from server components.

## Application structure

```
web/
├── src/
│   ├── app/                # App Router pages + API routes
│   ├── components/         # UI primitives + generator/history/carousel blocks
│   ├── lib/                # Config, Prisma, validators, utilities
│   ├── services/           # ai, scheduler, linkedin, carousel logic
│   └── types/              # Shared TypeScript contracts
├── prisma/                 # Prisma schema, migrations, seed data
└── public/                 # Static assets
```

## Phase 2 roadmap (implemented foundations)

- ✅ Scheduler modal + `/api/schedule-post` + job runner endpoint
- ✅ Carousel templates (JSON schema + renderer + seed data)
- ✅ LinkedIn integration service with env-based toggle
- ⏭️ Multi-user auth & LinkedIn OAuth hand-off
- ⏭️ Move job runner to cron/queue (e.g. Temporal/Trigger.dev) for production SLAs
- ⏭️ Persistent carousel editing experience + export to Figma/PDF
- ⏭️ Multi-LLM provider support (Anthropic, Gemini) behind `services/ai`

## Testing & quality

- `npm run lint` — Next.js ESLint (needs `DATABASE_URL` in env)
- `npm run db:seed` — Seeds default carousel templates
- `npm run db:generate` / `db:push` — Prisma helpers for iterative schema work

## Deployment notes

- Designed for serverless-friendly hosting (Vercel, Render, Railway, Fly)
- All secrets live in environment variables (`.env.local` is gitignored)
- `services` layer keeps AI, scheduling, and integrations swappable
- `app/api/jobs/run` can be wired to a cron (Vercel Cron, Railway scheduler, etc.) for automated posting

## Open questions / TODOs

1. Add authentication + user scoping (`userId` columns already available)
2. Persist LinkedIn OAuth tokens & refresh flows
3. Expand carousel editor with inline editing + export tools
4. Add automated tests (Playwright/Vitest) covering generator + scheduling flows
5. Introduce background queue (BullMQ/Temporal) when auto-posting volume increases
