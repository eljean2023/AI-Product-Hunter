# AI Sales Assistant

## Demo account

Run `npx prisma db seed` to create a "AI Sales Assistant Demo" company with an admin
login you can use to show the live marketing-page lead intake populating a real
dashboard:

- Email: `demo@aisalesassistant.com`
- Password: `DemoPass123!` (or whatever `DEMO_PASSWORD` is set to in your environment)

Leads submitted through the public marketing page with no other tenant context are
automatically attached to this company.

## Notifications

Set `RESEND_API_KEY` to send real hot-lead emails via Resend. Without it, emails are
logged to the server console instead so local development doesn't require an API key.
Slack and generic webhook delivery are configured per-company from
`/dashboard/settings` (admin only).
