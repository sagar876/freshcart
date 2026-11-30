# FreshCart

A grocery shopping prototype for Dubai: browse and search products, manage a cart, check out with delivery details, a delivery time and a mock payment, and reorder from your order history. Every fee is visible from the cart onward.

| | |
|---|---|
| **Live app** | https://freshcart-mocha-pi.vercel.app |
| **Storybook** | https://freshcart-mocha-pi.vercel.app/storybook/ |
| **Designs** | Figma file "FreshCart Checkout — Design System", page 04–07 (screens built from this code) |

> Prototype: there is no real backend or payment gateway. All data comes from an in-browser mock API, no payment is taken and nothing is delivered.

## What you can do

1. **Shop:** 50 products in 9 categories, with photos, pack sizes, prices, discounts and stock.
2. **Search:** results update as you type (300 ms debounce, no Enter needed), with empty, loading and error states. Clearing the box returns to the shop.
3. **Add to cart:** Add turns into a quantity stepper; limits follow stock (max 10 per item).
4. **Manage the cart:** change quantities, remove (− at 1 removes with Undo), see the full bill: item total, AED 15 delivery, AED 5 service fee, VAT included, total.
5. **Your details:** guest checkout by default, or one-tap demo sign-in with saved addresses. Addresses outside the delivery area (and other emirates) are shown disabled with an (i) explaining why. Optional delivery instructions: a preset (Leave at door, Call on arrival, …) plus a note.
6. **Delivery time:** 7-day date strip and time slots. Express is pre-selected when available, and the chosen time is held for 15 minutes.
7. **Payment & review:** saved card, new card, Apple Pay (simulated) or cash on delivery. Expired saved cards can't be chosen.
8. **Order confirmation:** order number, delivery, items, amount paid and next steps.
9. **Your orders** (signed in): past orders with status, items, total and delivery time. **Repeat order** adds the products to the cart at today's prices and stock, and lists anything not added, reduced or repriced. It never reuses the old delivery time or payment.
10. **Account menu** (signed in): Your orders and Sign out.

Checkout has a labelled Back button on every step that follows browser history; entered details and the held time are kept.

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
| `pnpm build:with-storybook` | Production build plus Storybook in `dist/storybook/` (used by Vercel) |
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
  features/         products, search, cart, checkout, orders, location, account, consent
  services/         api client, payments gateway, analytics
  infrastructure/   mock-api (handlers, catalogue, orders, past orders, slots, mock payment provider)
  styles/           design tokens (tokens.css) and Tailwind theme (globals.css)
```

- **Pricing is calculated in one place.** `domain/pricing/price-cart.ts` produces every total (cart, checkout, orders, mock server). Components only display a `PriceBreakdown`. Money is stored as integer fils (1 AED = 100 fils).
- **State:** server data via TanStack Query. The cart (persisted, synced across tabs) and checkout progress (per session) live in Zustand. The cart reconciles itself with each server quote: quantities capped to stock, price changes flagged, unavailable items excluded from totals.
- **Design system:** tokens from the FreshCart Figma file (`styles/tokens.css`, Instrument Sans, evergreen brand colour). Tailwind exposes only these semantic tokens.
- **Accessibility:** targets WCAG 2.1 AA: labelled controls, 44px touch targets, visible focus, focus moved to each new page's heading, errors shown beside fields with a summary, screen-reader announcements, reduced-motion support.
- **Toasts** are used sparingly: only "removed from your cart" with Undo, order placed / payment failed, and signed in / signed out. They close after 2 s and never replace inline messages.

## Performance

Measured with Lighthouse on production: desktop Performance 100; mobile 88–93, with LCP 7.5 s → about 2.5 s. Accessibility 100 and SEO 100 on both.

- The app renders immediately. The mock API starts after page load, and API requests wait for it (`services/api/mock-ready.ts`). The shop's first paint uses a catalogue snapshot built from the same mock data (`features/products/catalogue-snapshot.ts`).
- Product photos come in 200, 400 and 600 px (`name-200.webp`, `name-400.webp`, `name.webp`) via `srcset`, with 96 px category images. The first photos load with high priority, and the first one is requested from `index.html`.
- GA4 and Clarity load after the page has loaded and the browser is idle; events sent before then are queued.
- Latin-only fonts. Toasts, the location dialog and the signed-in account menu load on demand. MSW's 110 KB `tldts` dependency is replaced by a tiny stand-in (`infrastructure/mock-api/tldts-lite.ts`), since the mock never sets cookies.
- Fingerprinted `/assets/*` are cached for a year (immutable), images for 30 days, and HTML is always revalidated.

Mobile 100 would need the shop page pre-rendered to HTML at build time; that is not done yet.

## Mock API and payments

The app calls a real HTTP API (`VITE_API_BASE_URL`, `/api` by default). With `VITE_ENABLE_MOCK_API=true`, [Mock Service Worker](https://mswjs.io) answers those requests in the browser. Turn it off to use a real backend. The worker (`public/freshcart-sw.js`) only handles `/api/` requests; everything else, including analytics scripts, goes to the network untouched.

- **Endpoints:** products (search, filter, sort), categories, inventory, cart quote, addresses, delivery slots and holds, payment methods, orders (create, get, list for a customer), payments.
- **Order history:** the demo account has four seeded past orders (`infrastructure/mock-api/data/past-orders.ts`), chosen to exercise Repeat order: one item out of stock, one with low stock, one repriced, one discontinued. Orders placed while signed in are added.
- **Deterministic:** seeded latency and failures (`VITE_MOCK_SEED`); stock and orders persist in `localStorage`.
- **Scenarios** per browser tab via the URL, e.g. `/?mock=slow`: `slow`, `offline`, `flaky`, `server-error-once`, `stock-drift`, `price-change`, `payment-declined`, `slot-taken`. `?mock=default` clears it; `?mock-reset` restores the starting stock.

**Payments.** Card details go only to a separate mock payment provider, which returns a single-use token; the shop's API only ever sees tokens. Card numbers and security codes are never stored or logged. Order creation and payment use idempotency keys, so retries and double taps never create two orders or charge twice.

| Test card (any future expiry, any 3-digit security code) | Result |
|---|---|
| 4242 4242 4242 4242 | Success |
| 4000 0000 0000 0002 | Declined |
| 4000 0000 0000 9995 | Insufficient funds |
| 4000 0000 0000 0069 | Expired card |
| 4000 0000 0000 3220 | Bank verification (approve or cancel) |
| 4000 0000 0000 0101 | Slow response: times out, then confirmed by a status check |

**Demo account:** use "Sign in" (no password) to continue as Sara Al Mansoori. Saved cards: Visa •• 4242 succeeds, Mastercard •• 0002 declines, and Amex •• 0069 is expired, so it's shown but can't be chosen.

## Analytics

Google Analytics 4 (funnel) and Microsoft Clarity (recordings, heatmaps) sit behind one service (`services/analytics`). By default analytics runs without a consent prompt, and shoppers can opt out at any time via **Privacy choices** on the shop page. Set `VITE_ANALYTICS_REQUIRE_CONSENT=true` to show a consent banner and load nothing until the shopper accepts. This is recommended before collecting data from real users in regions such as the EU/UK or under UAE PDPL.

| Variable | Purpose |
|---|---|
| `VITE_GA4_MEASUREMENT_ID` | e.g. `G-XXXXXXXXXX`; empty = off |
| `VITE_CLARITY_PROJECT_ID` | Clarity project id; empty = off |
| `VITE_ANALYTICS_DEBUG` | `true` prints the exact payloads to the console |
| `VITE_ANALYTICS_REQUIRE_CONSENT` | `false` (default): on by default with opt-out; `true`: consent banner first |
| `VITE_APP_ENV` | `prototype` marks all events `is_demo` and sends purchases as `purchase_completed` instead of GA4 `purchase`, so demo orders are never revenue |

- **Events:** `product_list_viewed`, `product_viewed`, `product_added_to_cart`, `product_quantity_updated`, `cart_viewed`, `cart_item_removed`, `cart_quantity_updated`, `begin_checkout`, `checkout_step_viewed`, `delivery_details_completed`, `delivery_slot_selected`, `delivery_slot_unavailable`, `payment_step_reached`, `payment_started`, `payment_failed`, `payment_retried`, `form_validation_failed`, `purchase_completed`.
- **GA4 names:** `view_item_list`, `add_to_cart`, `view_cart`, `begin_checkout`, `add_shipping_info` (details submitted), `select_delivery_slot`, `add_payment_info` (payment step reached), and `purchase` outside the prototype.
- **No personal data:** parameters are allow-listed, and anything resembling an email, phone or card number is dropped (order and product ids are checked by format). Checkout, confirmation and addresses are masked in Clarity.
- Analytics errors are caught and never affect shopping.
- Analytics IDs are set only in Vercel's **production** environment, so preview deployments run without analytics.

## Deployment (Vercel)

`vercel.json` configures the build (`pnpm build:with-storybook`), single-page routing (except `/assets`, `/images`, `/storybook`, the service workers, `robots.txt` and the favicon), security headers and caching. Production defaults are in `.env.production` (no secrets). Values set in the Vercel project's Environment Variables take precedence; production sets `VITE_GA4_MEASUREMENT_ID` and `VITE_CLARITY_PROJECT_ID` there.

Build locally with Vercel's build and upload the output:

```bash
pnpm dlx vercel login
pnpm dlx vercel pull --yes --environment=production   # project settings + env vars
pnpm dlx vercel build --prod                          # app + Storybook
pnpm dlx vercel deploy --prebuilt --prod
```

For a preview deployment (no analytics), run `vercel build` and `vercel deploy --prebuilt` without `--prod`. A remote build (`vercel deploy --prod` without `--prebuilt`) once served no files, so the prebuilt flow is the verified path.

## Designs (Figma)

Screens, prototype and developer handoff live in the Figma file, page **"04–07 · Screens, Prototype & Handoff"**. They are generated from this code by a local Figma plugin (`FreshCart DS Builder`, command "5 · Build all screens from code"), which is kept outside this repository. Re-run it after UI changes so the designs stay in step with the app.
