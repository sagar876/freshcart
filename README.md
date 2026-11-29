# FreshCart

A grocery shopping prototype for Dubai: browse products, manage a cart, and check out with delivery details, a delivery time and a mock payment — with every fee visible from the cart onward.

**Live demo:** https://freshcart-mocha-pi.vercel.app

> Prototype: there is no real backend or payment gateway. All data comes from an in-browser mock API, no payment is taken and nothing is delivered.

## What you can do

1. **Shop** — 50 products in 9 categories, with photos, pack sizes, prices and stock.
2. **Add to cart** — Add turns into a quantity stepper; limits follow stock (max 10 per item).
3. **Manage the cart** — change quantities, remove (with undo), see the full bill: item total, AED 15 delivery, AED 5 service fee, VAT included, total.
4. **Your details** — guest checkout by default, or a one-tap demo sign-in with saved addresses.
5. **Delivery time** — 7-day date strip and time slots; a chosen time is held for 15 minutes.
6. **Payment & review** — saved card, new card, Apple Pay (simulated) or cash on delivery.
7. **Order confirmation** — order number, delivery, items, amount paid and next steps.

## Tech stack

React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · shadcn/ui-style components on Radix UI · React Router · TanStack Query · Zustand · React Hook Form + Zod · Lucide icons · Mock Service Worker · Storybook · oxlint · pnpm

## Getting started

Requires Node 22+ and pnpm.

```bash
pnpm install
cp .env.example .env.local   # optional: adjust mock API and analytics settings
pnpm dev                     # http://localhost:5173
```

| Command | What it does |
|---|---|
| `pnpm dev` | Development server with the mock API |
| `pnpm build` | Type-check and production build to `dist/` |
| `pnpm preview` | Serve the production build locally |
| `pnpm typecheck` / `pnpm lint` | TypeScript and oxlint checks |
| `pnpm storybook` | Component library on http://localhost:6006 |

## Architecture

```
src/
  app/              providers, router, layouts (shop, checkout), route focus, analytics bridge
  components/       ui/ (design-system primitives), layout/, shared/
  domain/           framework-free business logic
    models/         Zod schemas = TypeScript types = API contracts
    pricing/        priceCart() and pricing-config.ts (fees, VAT, promos)
    rules/          inventory, cart reconciliation, delivery zone and slots
    validation/     contact, address and card rules
  features/         products, cart, checkout, orders, location, account, consent
  services/         api client, payments gateway, analytics
  infrastructure/   mock-api (handlers, catalogue, orders, slots, mock payment provider)
  styles/           design tokens (tokens.css) and Tailwind theme (globals.css)
```

- **Pricing is calculated in one place.** `domain/pricing/price-cart.ts` produces every total (cart, checkout, orders, mock server). Components only display a `PriceBreakdown`. Money is stored as integer fils (1 AED = 100 fils).
- **State:** server data via TanStack Query; the cart (persisted, synced across tabs) and checkout progress (per session) in Zustand. The cart reconciles itself with each server quote: quantities capped to stock, price changes flagged, unavailable items excluded from totals.
- **Design system:** tokens from the FreshCart Figma file (`styles/tokens.css`, Instrument Sans, evergreen brand colour). Tailwind exposes only these semantic tokens.
- **Accessibility:** targets WCAG 2.1 AA — labelled controls, 44px touch targets, visible focus, focus moved to each new page's heading, screen-reader announcements for cart changes, reduced-motion support.

## Mock API and payments

The app calls a real HTTP API (`VITE_API_BASE_URL`, `/api` by default). With `VITE_ENABLE_MOCK_API=true`, [Mock Service Worker](https://mswjs.io) answers those requests in the browser — swap in a real backend by turning it off.

- Endpoints: products (search, filter, sort), categories, inventory, cart quote, addresses, delivery slots and holds, payment methods, orders, payments.
- Deterministic: seeded latency and failures (`VITE_MOCK_SEED`); stock and orders persist in `localStorage`.
- Scenarios per browser tab via the URL, e.g. `/?mock=slow`: `slow`, `offline`, `flaky`, `server-error-once`, `stock-drift`, `price-change`, `payment-declined`, `slot-taken`. `?mock=default` clears it; `?mock-reset` restores the starting stock.

**Payments.** Card details go only to a separate mock payment provider, which returns a single-use token; the shop's API only ever sees tokens. Card numbers and security codes are never stored or logged. Order creation and payment use idempotency keys, so retries and double taps never create two orders or charge twice.

| Test card (any future expiry, any CVC) | Result |
|---|---|
| 4242 4242 4242 4242 | Success |
| 4000 0000 0000 0002 | Declined |
| 4000 0000 0000 9995 | Insufficient funds |
| 4000 0000 0000 0069 | Expired card |
| 4000 0000 0000 3220 | Bank verification (approve or cancel) |
| 4000 0000 0000 0101 | Slow response — times out, then confirmed by a status check |

Saved cards for the demo account: Visa •• 4242 succeeds, Mastercard •• 0002 and Amex •• 0069 decline.

## Analytics

Google Analytics 4 (funnel) and Microsoft Clarity (recordings, heatmaps), behind one service (`services/analytics`). By default analytics runs without a consent prompt; shoppers can opt out at any time via **Privacy choices** on the shop page. Set `VITE_ANALYTICS_REQUIRE_CONSENT=true` to show a consent banner and load nothing until the shopper accepts (recommended before collecting data from real users in regions such as the EU/UK or under UAE PDPL).

| Variable | Purpose |
|---|---|
| `VITE_GA4_MEASUREMENT_ID` | e.g. `G-XXXXXXXXXX`; empty = off |
| `VITE_CLARITY_PROJECT_ID` | Clarity project id; empty = off |
| `VITE_ANALYTICS_DEBUG` | `true` prints the exact payloads to the console |
| `VITE_ANALYTICS_REQUIRE_CONSENT` | `false` (default): on by default with opt-out; `true`: consent banner first |
| `VITE_APP_ENV` | `prototype` marks all events `is_demo` and sends purchases as `purchase_completed` instead of GA4 `purchase`, so demo orders are never revenue |

- Events: `product_list_viewed`, `product_viewed`, `product_added_to_cart`, `product_quantity_updated`, `cart_viewed`, `cart_item_removed`, `cart_quantity_updated`, `begin_checkout`, `checkout_step_viewed`, `delivery_details_completed`, `delivery_slot_selected`, `delivery_slot_unavailable`, `payment_started`, `payment_failed`, `payment_retried`, `purchase_completed`. Ecommerce events use GA4 names (`view_item_list`, `add_to_cart`, `view_cart`, `begin_checkout`, `add_shipping_info`, `add_payment_info` …).
- No personal data: parameters are allow-listed and anything resembling an email, phone or card number is dropped. Checkout, confirmation and addresses are masked in Clarity.
- Analytics errors are caught and never affect shopping.

## Deployment (Vercel)

Live: **https://freshcart-mocha-pi.vercel.app**

`vercel.json` configures the Vite build, single-page routing, security headers and caching (the mock service worker is never cached). Production defaults are in `.env.production` (no secrets); values set in the Vercel project's Environment Variables take precedence. Production currently sets `VITE_GA4_MEASUREMENT_ID` and `VITE_CLARITY_PROJECT_ID` there.

Deploy by building locally with Vercel's build and uploading the output:

```bash
pnpm dlx vercel login
pnpm dlx vercel pull --yes --environment=production   # project settings + env vars
pnpm dlx vercel build --prod
pnpm dlx vercel deploy --prebuilt --prod
```

A remote build (`vercel deploy --prod` without `--prebuilt`) completed but served no files on the first attempt, so the prebuilt flow above is the verified path.
