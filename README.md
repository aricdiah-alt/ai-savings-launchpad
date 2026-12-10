# AI Subscription Masterclass

A conversion-focused React and TypeScript landing page with a protected admin dashboard for an external Supabase project.

## Included

- Responsive AI subscription masterclass landing page
- Exact configurable WhatsApp CTA destinations with new-tab tracking
- Persistent visitor countdown and seamless authentic AI logo marquee
- Draft and published landing content
- Secure admin login with database-enforced administrator roles
- Overview, analytics charts, campaign settings, integrations, and admin profiles
- Consent-aware Meta Pixel PageView, ViewContent, and Lead events
- First-party anonymous visitor and campaign attribution
- Validated, rate-limited public analytics ingestion through SQL RPC

## External Supabase setup

Follow **[SETUP.md](SETUP.md)** for the complete connection, SQL, first-admin, Pixel, verification, and deployment instructions.

The SQL setup is in **[db/schema.sql](db/schema.sql)**. Copy the public environment values from `.env.example`; never expose a service-role key to browser code.

## Development

```bash
bun install
bun run dev
```

## Tests

```bash
bunx vitest run --maxWorkers=2
```

Built with TanStack Start, React, TypeScript, Tailwind CSS, Supabase, Recharts, and Lucide icons.
