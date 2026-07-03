# AI Sales Assistant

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
"Failed to synchronize lead with the database." Check the server logs for the underlying
Prisma error code (P1001 = DB unreachable, P2021 = table doesn't exist because migrations
were never applied) rather than trusting that generic message alone.

In production, run `npx prisma migrate deploy` against the real `DATABASE_URL` as part of
your deploy step — the schema is never applied automatically.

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

Set `RESEND_API_KEY` (plus `FROM_EMAIL`, a verified Resend sender) to send real emails:
password resets, hot-lead alerts, and demo-booking alerts. Without `RESEND_API_KEY`,
emails are logged to the server console instead so local development doesn't require an
API key. `ADMIN_EMAIL` receives hot-lead and demo-booking alerts from the public
marketing-site intake form. Slack and generic webhook delivery are configured
per-company from `/dashboard/settings` (admin only).

## Spam protection

The public lead-intake endpoint (`POST /api/v1/sales/assistant`) has a honeypot field
(`website`, hidden off-screen in the form — any value there is treated as a bot and
silently discarded) and a basic in-memory per-IP rate limit (5 requests/minute).
