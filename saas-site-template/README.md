# SaaS site template

A Next.js App Router template for software sold by subscription or one-time
buyout. It ships sign-up and sign-in, transactional email, file storage,
payments with Stripe or Paddle, and an account centre that shows exactly which
rights each purchase granted.

Access is never a boolean on the user. Every order or subscription writes its
own entitlement rows, each with its own expiry or revocation, so two purchases
never overwrite each other and a refund only ends what that order granted.

## Requirements

- Node.js 22.6 or newer
- npm

## Quick start

```bash
npm install
cp .env.example .env
npm run db:migrate
npm run dev
```

With no provider keys the site runs in local mode: an embedded PGlite database
in `.data/pglite`, email printed to the terminal, files written to `.storage`,
and checkout turned off. Sign up, open the verification link from the terminal
log, and sign in.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm run start` | Production build and server |
| `npm run lint` / `npm run typecheck` | ESLint and TypeScript |
| `npm test` | Unit tests (no database) |
| `npm run test:db` | Database tests against an in-memory PGlite |
| `npm run check` | Lint, typecheck and both test suites |
| `npm run config:check` | Reports every capability and exits 1 on a broken one |
| `npm run db:migrate` | Applies migrations to the configured database |
| `npm run db:generate` | Generates a migration from `src/db/schema.ts` |
| `npm run db:ping` | Verifies the database connection |
| `npm run worker` | Standalone queue worker, needs `DATABASE_DRIVER=postgres` |

## Capabilities

Every optional capability is in one of three states, and nothing silently falls
back to a fake success:

- **off**: the feature is not configured and its UI stays hidden.
- **ready**: configured and working.
- **incomplete**: switched on but missing keys. Payments answer 503, storage
  and email fail loudly instead of pretending to work, and
  `npm run config:check` exits 1.

Run `npm run config:check` before every deploy. In production it also refuses
preview email, Stripe test keys and Paddle sandbox, and warns about the
single-process database and local storage.

## Configuration

Copy `.env.example` and fill in what you use. `NEXT_PUBLIC_SITE_URL` must be
the public origin, because payment redirects and email links are built from it.

### Database

| Variable | Notes |
| --- | --- |
| `DATABASE_DRIVER` | `pglite` (embedded, local) or `postgres` (production) |
| `PGLITE_DATA_DIR` | Data directory for pglite, default `.data/pglite` |
| `DATABASE_URL` | Required for postgres |

PGlite allows one process per data directory. When it is selected the app
drains the email and payment queues inside the web process, and
`npm run worker` refuses to start. With postgres, run the app and the worker as
separate processes.

### Authentication

`BETTER_AUTH_SECRET` is required in production. `BETTER_AUTH_URL` should match
`NEXT_PUBLIC_SITE_URL`. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, or
`GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`, to enable an OAuth provider; a
half-configured provider is reported as incomplete.

Email confirmation is required before the first sign-in.

### Email

| Variable | Notes |
| --- | --- |
| `EMAIL_PROVIDER` | `preview` logs the message, `resend` sends it |
| `RESEND_API_KEY`, `EMAIL_FROM` | Required for resend |
| `EMAIL_REPLY_TO` | Optional |

Mail is queued in `email_outbox` and sent by the worker with retries, backoff
and a dedupe key, so a provider outage does not lose a verification email.

### Payments

| Variable | Notes |
| --- | --- |
| `PAYMENT_PROVIDER` | `none`, `stripe` or `paddle` |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Stripe credentials |
| `PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, `PADDLE_ENVIRONMENT` | Paddle credentials |
| `STRIPE_PRICE_*`, `PADDLE_PRICE_*` | One price id per offer in `src/config/offers.ts` |

Point the provider's webhook at `https://your-domain/api/webhooks/stripe` or
`https://your-domain/api/webhooks/paddle`. The route verifies the signature,
stores the event once, and applies it. Access follows that webhook, never the
success page, so the return page only reports what the provider confirmed.

Edit `src/config/offers.ts` to change the plans, their prices and what each one
grants.

### Storage

| Variable | Notes |
| --- | --- |
| `STORAGE_DRIVER` | `local` or `s3` |
| `LOCAL_STORAGE_DIR` | Directory for local storage, default `.storage` |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Required for s3 |
| `S3_FORCE_PATH_STYLE`, `S3_PUBLIC_URL` | Optional |

Uploads are limited to 25 MB, stored under a per-user key, and only served to
their owner. S3 downloads use short-lived signed URLs.

## Deployment

Run `npm run config:check` and `npm run db:migrate` as part of the release, then
start the app.

- **Hosted platform**: set `DATABASE_DRIVER=postgres` with a managed database,
  and run `npm run worker` as a second process or a scheduled job.
- **Container**: build the included `Dockerfile`, run migrations with the same
  image, then start the app and the worker as two containers sharing the
  database and, for local storage, a volume.

Keep `.data` and `.storage` out of the image; both are instance-local state.

## Project layout

```
src/app/[locale]        Localized pages, including account and workspace
src/app/api             Auth, checkout, webhooks, billing portal, files, workspace
src/commerce            Orders, subscriptions, entitlements, payment event inbox
src/payments            Stripe and Paddle adapters behind one interface
src/email               Outbox, worker and templates
src/storage             Local and S3 adapters behind one interface
src/config              Runtime environment, capabilities, offers, diagnostics
src/db                  Drizzle schema, client and migrations
tests/unit              Tests that need no database
tests/database          Tests against an in-memory PGlite
```

## Out of scope

Teams and seats, usage metering, credit wallets, running two payment providers
at once, promotional pricing, a full admin back office, and marketing email are
deliberately left out. Add them on top of the entitlement model rather than
around it.
