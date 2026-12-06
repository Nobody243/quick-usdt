# Quick USDT

A peer-to-peer USDT marketplace interface: traders post buy and sell offers
priced in PKR, counterparties open trades against them, and each trade moves
through a small, strictly enforced state machine until it is released and
reviewed.

**Live demo:** https://quick-usdt.vercel.app

> **This is a portfolio project, not a financial service.** No real trades,
> funds or crypto are handled. Escrow and settlement are simulated, and in demo
> mode every trader, offer and review is fictional sample data.

## Features

- **Marketplace** with buy/sell sides and filters for amount, payment method
  and sort order. Filters live in the URL. Table layout on desktop, cards on
  mobile.
- **Offer pages** with price, limits, terms, advertiser reputation and a trade
  panel that validates the amount against the offer's limits.
- **Trade flow**: `pending → paid → released`, or `pending → cancelled`. Each
  transition belongs to exactly one party and is enforced server-side.
- **Reviews**: one per party per completed trade, feeding the public rating.
- **Seller role and KYC**: posting offers requires an approved identity
  submission, reviewed by an admin.
- **Seller tools**: create, edit, pause, resume and delete offers.
- **Dashboard and public trader profiles**.
- **Demo mode** that runs the whole app with no backend (see below).
- Light and dark themes, keyboard-accessible components, loading, empty and
  error states.

## Tech stack

- [Next.js 15](https://nextjs.org) App Router, React 19, Server Components and
  Server Actions
- TypeScript, [Zod](https://zod.dev) and React Hook Form
- Tailwind CSS 3 with [shadcn/ui](https://ui.shadcn.com) components
  (Radix primitives), Inter Tight and Geist Mono, Lenis smooth scrolling
- [Supabase](https://supabase.com): Postgres, Auth and row level security

## Screenshots

| Home | Trade walkthrough | Marketplace | Offer |
| --- | --- | --- | --- |
| ![Home](docs/screenshots/home.jpg) | ![Scroll walkthrough of a trade](docs/screenshots/walkthrough.jpg) | ![Marketplace](docs/screenshots/marketplace.jpg) | ![Offer detail](docs/screenshots/offer.jpg) |

| Rate calculator | Trade flow | Safeguards | Closing band |
| --- | --- | --- | --- |
| ![Rate calculator ranking offers for an amount](docs/screenshots/calculator.jpg) | ![Trade flow line scrubbed by scroll](docs/screenshots/trade-flow.jpg) | ![Safeguards grid](docs/screenshots/safeguards.jpg) | ![Closing call to action](docs/screenshots/closing.jpg) |

| Intro | Dashboard | Trades | My offers |
| --- | --- | --- | --- |
| ![Opening animation: the best price rolling into place](docs/screenshots/intro.jpg) | ![Dashboard with the next step for the seller](docs/screenshots/dashboard.jpg) | ![Trades grouped by whose turn it is](docs/screenshots/trades.jpg) | ![Seller's offers as cards](docs/screenshots/my-offers.jpg) |

## Demo mode

When `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are not
set, the app runs entirely on built-in sample data. This is how the public
deployment runs.

- **Sign-in** is two buttons on `/auth/sign-in`: "sample buyer" and "sample
  seller". Choosing one sets an `httpOnly` cookie (`qusdt_demo_user`) naming
  the persona. There are no credentials and no accounts.
- **Your changes** (trades you open, offers you edit, reviews, profile edits)
  are stored in cookies in your own browser and layered over the shared sample
  data. Nothing is written server-side, other visitors never see your changes,
  and signing out clears everything. Each visitor can keep a handful of
  changes (4 offers, 8 trades, 6 reviews) so the cookies stay small.
- **Trades** can be walked through end to end. Because there is no real
  counterparty, the trade page offers a "Simulate their step" button.
- **KYC is disabled.** The verification screen is a read-only preview and the
  server refuses submissions, so the demo never collects identity details.

Payment method names (Raast, Easypaisa, JazzCash and so on) are used only as
labels for sample data. This project is not affiliated with any of them.

## Local setup

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. With no `.env.local` the app starts in demo mode.

| Script              | What it does                   |
| ------------------- | ------------------------------ |
| `npm run dev`       | Development server (Turbopack) |
| `npm run build`     | Production build               |
| `npm run start`     | Serve the production build     |
| `npm run lint`      | ESLint                         |
| `npm run typecheck` | `tsc --noEmit`                 |
| `npm run format`    | Prettier                       |

## Environment variables

Copy `.env.example` to `.env.local`. All variables are optional.

| Variable                        | Purpose                                                     |
| ------------------------------- | ----------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase project URL. Leave empty for demo mode.            |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon (publishable) key. Leave empty for demo mode. |
| `NEXT_PUBLIC_SITE_URL`          | Canonical URL for metadata and auth email redirects.        |

The app never uses the Supabase service-role key. Do not add it.

## Supabase setup

1. Create a Supabase project.
2. Apply the schema in
   [`supabase/migrations/20250101000000_init.sql`](supabase/migrations/20250101000000_init.sql),
   either by pasting it into the SQL editor or with the CLI:

   ```bash
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   ```

3. In **Authentication → URL configuration**, set the site URL and add
   `<site-url>/auth/callback` as a redirect URL.
4. Put the project URL and anon key in `.env.local` and restart the dev server.
5. To review seller verification requests, promote one account to admin from
   the SQL editor:

   ```sql
   update public.profiles set role = 'admin' where username = 'your_username';
   ```

   The admin screen is at `/admin/kyc`.

### How authorization works

The browser never talks to Supabase directly. Server Components and Server
Actions use the anon key together with the signed-in user's session, so row
level security is the authorization boundary.

- Clients can directly write only their own profile text fields and their own
  offers (column-level grants plus RLS policies).
- Everything with rules attached goes through `SECURITY DEFINER` functions that
  identify the caller with `auth.uid()`: `open_trade`, `advance_trade`,
  `submit_review`, `submit_kyc` and `review_kyc`.
- Roles, KYC status, ratings and trade counts cannot be written by clients.

## Project structure

```
src/
  app/                    Routes (App Router)
    page.tsx              Home
    marketplace/          Offer list with filters
    ads/[id]/             Offer detail and trade panel
    traders/[id]/         Public trader profile
    dashboard/            Signed-in overview
    trades/, trades/[id]/ Trade list and trade detail
    seller/ads/           Offer management, create and edit
    profile/, kyc/        Account settings and seller verification
    admin/kyc/            Verification review (admin only)
    auth/                 Sign-in, sign-up, email confirmation callback
  components/
    ui/                   shadcn/ui primitives
    layout/               Header, footer, navigation, theme, demo notice
    shared/               Page header, stats, badges, trader, reviews
    ads/, trades/, home/, auth/, account/   Feature components
  lib/
    data/
      types.ts            Domain types and the DataStore interface
      index.ts            getStore(): picks Supabase or the demo store
      rules.ts            Trade and filtering rules shared with the UI
      demo/               Sample data and the cookie-backed demo store
      supabase/           Supabase implementation of DataStore
    actions/              Server Actions (validate input, call the store)
    supabase/             Supabase server and middleware clients
    validation.ts         Zod schemas shared by forms and actions
  middleware.ts           Session refresh and protected-route redirects
supabase/
  migrations/             Single schema file: tables, RLS, functions
```

Pages and actions depend only on the `DataStore` interface. `getStore()` is
the one place that checks whether Supabase is configured, which keeps demo
logic out of the UI.

## Limitations

- Escrow is simulated. Releasing a trade changes its status and reputation
  counters; no assets are held or moved.
- There is no in-trade chat, dispute process, notification system or rate
  limiting.
- KYC collects text details only and has no document upload.
