# Cozy Daily Goals

Mobile-first cozy daily task web app built with TanStack Start, Better Auth, SQLite + Kysely, and TanStack AI.

## Features

- Google-only login using Better Auth
- Five-prompt personalization onboarding
- One AI-generated daily task (15-20 minutes)
- Complete/skip task actions with notes
- Streak tracking + timeline history
- Cron-ready pre-generation endpoint
- Warm cabin journal visual design optimized for mobile

## Stack

- TanStack Start (React)
- Better Auth
- SQLite + Kysely
- TanStack AI + OpenAI (`gpt-4.1-mini`)
- Tailwind CSS v4 + custom design tokens
- Vitest

## Quick start

1. Install dependencies:

```bash
bun install
```

2. Create env file:

```bash
cp .env.example .env
```

3. Run migrations:

```bash
bun run migrate
```

4. Start dev server on port 3000:

```bash
bun run dev -- --host 0.0.0.0 --port 3000
```

## Local Docker setup

1. Build and start app:

```bash
docker compose up --build
```

2. App URL:

```text
http://localhost:3000
```

3. SQLite is persisted to:

```text
./.data/daily-goals.db
```

## Google OAuth setup

- Configure Google OAuth redirect URI to:

```text
http://localhost:3000/api/auth/callback/google
```

- Configure Google OAuth JavaScript origin:

```text
http://localhost:3000
```

- For production, add:

```text
https://<your-domain>/api/auth/callback/google
https://<your-domain>
```

## Cron endpoint

`POST /api/jobs/pregenerate-daily`

Headers:

```text
x-cron-secret: <CRON_SECRET>
```

This endpoint pre-generates today tasks for users that do not have one yet.

## Cron worker command

Run one pregeneration execution:

```bash
npm run cron:pregenerate
```

Required env vars for the cron command:

- `APP_BASE_URL` (for example `https://your-app.up.railway.app`)
- `CRON_SECRET`

## Health endpoint

```text
GET /api/health
```

Returns:

```json
{ "ok": true }
```

## Testing

```bash
bun run test
```

## Railway deployment (Docker + SQLite volume)

1. Create web service from this repo using the included `Dockerfile`.
2. Attach a persistent volume mounted at `/data`.
3. Set web service env vars:
   - `BETTER_AUTH_SECRET`
   - `BETTER_AUTH_URL=https://<web-domain>`
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `OPENAI_API_KEY`
   - `CRON_SECRET`
   - `DATABASE_URL=/data/daily-goals.db`
4. Configure healthcheck path: `/api/health`.
5. Keep web replicas at `1` (SQLite file locking).

### Railway cron service

1. Create a second service from the same repo.
2. Use scheduled run command:

```bash
npm run cron:pregenerate
```

3. Set cron service env vars:
   - `APP_BASE_URL=https://<web-domain>`
   - `CRON_SECRET=<same-as-web>`

### Post-deploy smoke checks

1. `GET /api/health` returns `200`.
2. Google login works.
3. Onboarding saves profile.
4. Today page generates one task.
5. Cron run succeeds and does not duplicate today tasks.

## Notes

- Daily boundary uses each user profile timezone at local midnight.
- If AI generation fails, deterministic fallback tasks are used.
- Backups for `/data/daily-goals.db` should be scheduled in Railway ops.
