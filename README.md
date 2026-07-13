# AI Sales Assistant

## Environment variables

| Variable | Required? | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | **Required** | Postgres connection string. Without it, every database-backed request fails — see "Production deployment" below. |
| `AUTH_SECRET` | **Required** | Auth.js (next-auth v5) session encryption secret. Generate a real value for production with `npx auth secret` (or any 32+ byte random string) — never reuse the local dev value. |
| `RESEND_API_KEY` | Recommended | [Resend](https://resend.com) API key for real email delivery (password resets, hot-lead alerts, demo-booking alerts). Without it, emails are logged to the console instead — fine for local dev, not for production. |
| `FROM_EMAIL` | Recommended | Verified sender address on your Resend account/domain. Falls back to `ADMIN_EMAIL` in code, which only works for low-volume/dev use. |
| `ADMIN_EMAIL` | Recommended | Receives hot-lead and demo-booking alerts from the public marketing-site intake form. |
| `SUPPORT_EMAIL` | Recommended | Destination inbox for the dashboard's "Contact Support" form. Never shown in the UI. Falls back to `ADMIN_EMAIL` in code if unset — no hardcoded address. Currently a temporary Gmail inbox; switch to the real `support@softunitedai.com` mailbox later by changing only this value. |
| `RESEND_WEBHOOK_SECRET` | Recommended | Signing secret for the Resend webhook endpoint (`/api/webhooks/resend`), which advances `EmailLog.status` through Sent → Delivered → Opened → Clicked. Fails closed: every webhook event is rejected while this is unset, so Sent/Delivered/Opened/Clicked tracking silently stops updating (Marketing Center will show every send stuck at whatever status it last received). Get it from Resend Dashboard > Webhooks > \[your endpoint\] > Signing Secret. |

Check `/api/health` on any running deployment for a live, categorized report of which of
these are missing and what's actually broken as a result (see "Diagnosing issues" below).

### Email open/click tracking (Resend)

`EmailLog` status only ever reaches `OPENED`/`CLICKED` if Resend is actually told to track
opens/clicks — this is not something the app's send request controls. Two things must be
true on the **sending domain** in the Resend dashboard (Domains > your domain > Configuration):

1. **Open tracking** (and **click tracking**, if you want `CLICKED` too) toggled on. Both are
   **off by default** for every domain.
2. A **tracking subdomain** (e.g. `links.yourdomain.com`) added and DNS-verified — tracking
   silently does nothing until this CNAME is verified, even with the toggle on.

Also confirm in Resend Dashboard > Webhooks > \[your endpoint\] that `email.opened` and
`email.clicked` are included in the endpoint's subscribed event list (not just
`email.sent`/`email.delivered`/`email.bounced`).

The webhook handler (`lib/resend/webhookHandlers.ts`) already maps both events to
`EmailLogStatus.OPENED`/`CLICKED` — no code change is needed once the above is configured.

## Production deployment (Vercel or similar)

1. Provision a real Postgres database (Neon, Supabase, Vercel Postgres, RDS, etc.) — the
   local `prisma dev` / PGlite setup described below is **local-dev only** and unreachable
   from a deployed environment.
2. In your hosting provider's project settings, set `DATABASE_URL` (and `AUTH_SECRET`,
   plus the recommended email vars above) for the **Production** environment scope
   specifically — on Vercel, each environment variable has its own Preview/Production
   checkboxes, and a variable added without the Production box checked will not be visible
   to production requests, producing exactly the "can't reach database" symptoms this repo
   guards against.
3. Deploy. The `build` script (`npm run build`) now runs `prisma migrate deploy`
   automatically before `next build` — it applies any committed, pending migrations to
   `DATABASE_URL` and fails the build loudly if that fails, rather than shipping a version
   of the app that would run against a stale or unreachable schema. It intentionally never
   runs `prisma migrate dev` (interactive, can reset/drop data — unsafe outside local dev).
   - If `DATABASE_URL` isn't set yet at build time, the migration step logs a warning and
     skips itself non-fatally, so the rest of the app can still deploy; database-backed
     features will report the problem clearly via `/api/health` and server logs until it's
     configured and the project is redeployed (environment variable changes require a new
     deployment to take effect).
   - If your database's build-time network access is restricted (e.g. an IP allowlist that
     excludes your host's build machines), set `SKIP_MIGRATE_ON_BUILD=true` and run
     `DATABASE_URL="<production connection string>" npx prisma migrate deploy` manually
     from a machine that can reach it instead.
4. Redeploy any time you change environment variables — Vercel snapshots them per
   deployment, so edits in the dashboard don't take effect until the next build.

## Diagnosing issues

- **`GET /api/health`** — reports, without leaking secrets, whether `DATABASE_URL` is set,
  whether the database is reachable, whether required tables exist, and whether email is
  configured. Returns HTTP 503 if any critical check (`DATABASE_URL` / connectivity /
  schema) fails, 200 otherwise. Safe to point an uptime monitor at.
- **Startup logs** — on boot, the app logs a clear `[startup]` warning/error listing any
  missing required or recommended environment variables (see `instrumentation.ts`).
- **Per-request logs** — the public lead-intake endpoint (`POST /api/v1/sales/assistant`)
  logs a specific, actionable `[sales-assistant]` line for every persistence failure,
  distinguishing:
  - `DATABASE_URL` not set at all
  - database unreachable (`P1001` — wrong host/credentials, or DB not running)
  - required tables missing (`P2021` — migrations never applied)
  - any other Prisma error (logged with its code/message/meta)

  The client only ever sees a generic "Failed to synchronize lead with the database."
  message — surfacing DB internals to a public, unauthenticated endpoint would leak
  infrastructure details — so always check these logs (or `/api/health`) for the real
  cause rather than trusting the generic message alone.

## Local database setup

`DATABASE_URL` in `.env` points at the local Prisma Postgres dev server, which is a
separate process from `next dev` and is **not** started automatically:

```
npx prisma dev      # keep running in its own terminal
npx prisma migrate deploy   # first run only / after pulling new migrations
npx prisma db seed          # optional: creates the demo login below
npm run dev
```

If `npx prisma dev` isn't running, every request that touches the database fails with
`P1001: Can't reach database server` — which the public lead-intake endpoint reports as
"Failed to synchronize lead with the database." See "Diagnosing issues" above for how to
find the underlying cause instead of trusting that generic message alone.

**Local-dev-only quirk:** `npx prisma dev`'s embedded database (PGlite, an in-process,
single-connection Postgres-compatible engine — see `AppData/Local/prisma-dev-nodejs`) does
not fully implement concurrent-connection/prepared-statement behavior the way a real
Postgres server does. `migrate dev` / `migrate deploy` / `migrate resolve` can intermittently
fail against it with `P1017`, `"unexpected message from server"`, or
`"prepared statement already exists"` if another process (the app, another CLI invocation)
already holds a connection. This is specific to the local emulation, not a bug in this
codebase or a concern for real Postgres in staging/production — retry the command after
stopping other processes connected to the dev DB if you hit it locally.

## Demo account

Run `npx prisma db seed` to create a "AI Sales Assistant Demo" company with an admin
login you can use to show the live marketing-page lead intake populating a real
dashboard:

- Email: `demo@aisalesassistant.com`
- Password: `DemoPass123!` (or whatever `DEMO_PASSWORD` is set to in your environment)

Leads submitted through the public marketing page with no other tenant context are
automatically attached to this company.

## Notifications

See "Environment variables" above for `RESEND_API_KEY` / `FROM_EMAIL` / `ADMIN_EMAIL`.
Slack and generic webhook delivery are configured per-company from `/dashboard/settings`
(admin only).

## Spam protection

The public lead-intake endpoint (`POST /api/v1/sales/assistant`) has a honeypot field
(`website`, hidden off-screen in the form — any value there is treated as a bot and
silently discarded) and a basic in-memory per-IP rate limit (5 requests/minute).
