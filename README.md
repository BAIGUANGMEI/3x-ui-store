# 3x-ui Store

A Next.js reseller storefront for 3x-ui. Users register, buy a traffic package through Stripe Checkout, and receive a 3x-ui subscription link after the Stripe webhook provisions a client.

## What is included

- Email/password accounts with HTTP-only session cookies
- Local SQLite order storage via Node 22 `node:sqlite`
- Sidebar dashboard with package purchasing at `/dashboard/plans`
- Stripe Checkout Sessions and signed webhook handling
- 3x-ui Bearer token API integration for `POST /panel/api/clients/add`
- User dashboard with order overview, fulfillment status, and subscription entry points
- Subscription sections at `/dashboard/subscriptions` and `/dashboard/subscriptions/[orderId]` for QR codes, direct links, copy/download actions, and traffic status
- Admin dashboard for editing package pricing, traffic, validity, feature text, active status, and per-plan inbound IDs

## Local setup

1. Copy `.env.example` to `.env.local` and fill the values.
2. Create a 3x-ui API token from Settings -> Security -> API Token.
3. Put the target inbound IDs in `THREEXUI_INBOUND_IDS`.
4. Start the app:

```bash
npm run dev
```

5. Forward Stripe webhooks to the app during local development:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Use the `whsec_...` value printed by Stripe CLI as `STRIPE_WEBHOOK_SECRET`.

## Admin packages

Set `ADMIN_EMAILS` to one or more comma-separated account emails, then log in with one of those accounts and open `/dashboard/admin`.

Packages are stored in SQLite. On the first run, the app seeds the three default packages; after that, package names, prices, traffic, validity, feature text, active status, and sort order are managed from the admin page.

Each package can optionally define `Inbound IDs`. If left empty, fulfillment uses the global `THREEXUI_INBOUND_IDS` value. If filled, that package is provisioned only on those inbound IDs.

## Important notes

- `THREEXUI_BASE_URL` must include any custom 3x-ui panel base path.
- 3x-ui `totalGB` is sent as bytes because the OpenAPI example for `clients/add` uses byte values.
- SQLite is good for local MVP validation. For production/serverless deployment, replace `src/lib/db.ts` with Postgres or another persistent database.
- The webhook endpoint must be reachable by Stripe in production: `/api/stripe/webhook`.
