# HER BRANDS architecture

HER BRANDS (PTY) LTD is one shopping house for several brands. Glossed by Her is the only house open at the start. The website is the first surface, and it can be installed as a Progressive Web App on a phone or computer. A later native iOS and Android app should reuse the same accounts, basket and orders, so the shop is split into a web interface, an application layer, a database we own, and integrations that stay on the server.

This preview runs without Shopify, a payment provider, a courier or a mailbox. The catalogue, prices and stock are demonstration data. Checkout saves an unpaid order and never marks it paid.

## Boundaries

```text
Browser (Next.js pages, mobile-first)
        |
        |  server actions and /api/v1
        v
Application layer (auth, basket pricing, gift rules, rewards, RBAC)
        |
        +-- Commerce adapter ---- mock catalogue today
        |                      \- Shopify Storefront + Admin later, server only
        |
        +-- Our database ------ accounts, rules, points, ambassadors, suppliers
        |
        +-- Payments ----------- not connected (intended: Shopify + Yoco / PayFast / Ozow)
        |
        +-- Delivery ----------- fee rules only (no courier booking)
```

The React pages do not import Shopify tokens, and they do not decide prices. A page asks the application layer. The application layer asks the commerce adapter and our database, then returns a result the page can render.

`/api/v1/health`, `/api/v1/brands` and `/api/v1/products` are the start of the app contract. They return JSON, they mark `demo: true`, and they do not expose secrets. Cart and checkout for a future app should call the same server functions, not a second copy of the rules.

## Frontend

Next.js App Router, TypeScript, Tailwind CSS.

- Storefront routes live in `src/app/(store)`.
- Staff routes live in `src/app/admin` and do not share the shop header.
- Ambassador and supplier portals are `/ambassador` and `/supplier`. The public explanations are `/ambassadors` and `/suppliers`.
- Reusable pieces: `src/components/ui` for buttons and fields, `src/components/commerce.tsx` for price, product and brand cards, `src/components/gift-builder.tsx` for the two box builders.

The visual system is blush, satin pink, cream and rose-gold. Headings use Cormorant Garamond. Body text uses Outfit. A script face is used only for short lines. The master logo is the header, footer and icon once `scripts/prepare-brand-assets.py` has copied the owner's file. Until that file is present, a text lockup is shown so the page still has a name.

Brand art:

- Glossed by Her uses the supplied product visual as the hero and the product image. Packaging notes shown in copy are hydrating formula, high shine and long-lasting. An unverified claim printed on the artwork is not repeated in copy.
- Glow by Her uses its logo and stays coming soon.
- Candles by Her uses the tagline "A little luxury in every light" and the collections The Signature Collection, The Sweet & Sips Collection and The Celebration Collection. Sculpted, sand, fun and drink-shaped candles sit inside those collections.
- Other houses use a monogram until their own logo files exist.

An education brand that was on an early mood board is excluded from the catalogue, navigation, copy and public files. The mood board itself is kept, if supplied, in `brand-assets/reference` and is not served.

## Application layer

| Module | Responsibility |
| --- | --- |
| `src/lib/auth.ts` | Passwords with bcrypt, session JWT in an httpOnly cookie, revocation in the database |
| `src/lib/rbac.ts` | Staff roles and permissions |
| `src/lib/storefront.ts` | Brands, products, stock overrides, CMS, delivery settings |
| `src/lib/price-cart.ts` | Reprices a basket on the server |
| `src/lib/giftbox.ts` | Box size recommendation and totals |
| `src/lib/rewards.ts` | Points balance, birthday credit, scheduled rule changes |
| `src/server/actions.ts` | Every mutation: register, basket, checkout, portals, staff tools |
| `src/middleware.ts` | Blocks unsigned visitors from account, admin and portals |

Validation uses Zod. Login is rate-limited in memory. That limiter does not survive a restart and is not shared across servers. Replace it before a public launch.

## Database

SQLite via Prisma, file `data/herbrands.db`. It is the application database, not the product system of record.

We store:

- users, sessions, addresses, consent, privacy requests
- baskets and unpaid orders
- brand visibility, demonstration stock overrides, discount codes
- packaging rules, delivery settings, CMS blocks
- membership, points ledger, reward offers, redemptions
- ambassadors, commission rows, announcements
- suppliers and private document metadata
- staff audit log

We do not store card numbers. Supplier files sit in `data/uploads`, outside `public/`, and are downloaded only by that supplier or a staff member who can review suppliers.

When Shopify is connected, products, variants, inventory, the Shopify cart and Shopify orders should be read and written through the adapter. Our tables for orders then become a local mirror of the Shopify order id plus the extra fields Shopify does not know: gift-box grouping, points, ambassador attribution. Do not keep two editable catalogues.

## Commerce adapter

`src/lib/commerce/shopify.ts` reads `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_STOREFRONT_ACCESS_TOKEN` and `SHOPIFY_ADMIN_ACCESS_TOKEN`. If any are missing, the shop stays on the mock catalogue in `src/lib/catalog.ts` and `src/lib/brands.ts`.

Even if the variables are filled in, this build still serves the demonstration catalogue. The Storefront query in that file has not been run against a shop. Do not describe Shopify as connected until a product list, a cart and an order status have been checked against the real store.

Currency is ZAR. Addresses use South African provinces and 4-digit postal codes. Delivery fees are nationwide settings. They do not call a courier.

## Checkout and payments

`placeOrderAction` reprices the basket, checks demonstration stock, writes an order with `paymentStatus: "not_connected"` and `status: "awaiting_payment"`, and clears the basket. The button says "Save unpaid order". There is no card field.

A staff refund creates a `RefundRecord` with status `recorded_not_processed`. It does not change the payment status to paid or refunded, and it does not call a gateway.

The intended live path is Shopify Checkout or Shopify payments with Yoco, PayFast or Ozow. That work starts only after the shop credentials and a payment provider exist.

## Gift boxes

Two builders share one calculator:

- Single-house box: items from one active brand, single-scope packaging.
- Signature box: items from every active brand, signature-scope packaging.

The client shows a running total. The server calculates it again before the lines are added, and again at checkout. Recommendation picks the smallest active rule whose maximum can hold the item count. Delivery is waived when goods plus packaging, after discount, reach the configured threshold. Discount codes apply to products, not to packaging or delivery.

## Membership

Section 35 of the Consumer Protection Act is implemented as behaviour, not only as a page:

- Points have no cash value. `cashRedeemable` is forced false. The staff form cannot turn it on.
- A purchase does not earn points until a payment is confirmed. This preview never confirms one.
- Referral points are stored as `pending`.
- Birthday points are credited once per calendar year when the saved month and day match today.
- Redemption spends points for a single-use discount code.
- A change to earn rates, referral points, birthday points or expiry is written as a pending change. It applies only after the notice period. The notice cannot be set below 20 business days. Weekends are skipped. Public holidays are not in the calculator yet.
- Members see the notice while the old numbers are still in force.
- A physical card request is recorded. Nothing is printed or posted.

## Ambassadors and suppliers

Applications start as `pending`. Portal tools check the database, not only the cookie. An approved ambassador gets a code and `/r/{code}`, which sets a cookie. Commission is `round(product total * rate / 10000)` and status `pending_payment`. There is no payout.

An approved supplier can edit catalogue and pricing notes and upload a PDF, PNG or JPEG up to 5 MB. Approval is not a purchase order.

## Staff roles

| Role | Can |
| --- | --- |
| owner, admin | Everything, including staff |
| merchandiser | Products, stock, brands, discounts, gift rules, content |
| support | Orders and customers |
| finance | Orders (read), payments, refund records, delivery settings, reports, audit |

The last owner cannot be removed. Changing a staff role deletes that person's sessions.

## Security

- Session cookie: httpOnly, SameSite=Lax, Secure in production.
- Passwords hashed with bcrypt, cost 12.
- Server-side validation on registration, addresses, contact, discounts and uploads.
- Security headers: nosniff, referrer policy, frame denial, locked camera and microphone.
- Marketing cookies and the registration marketing box start unticked.
- Search engines are asked not to index the site until `NEXT_PUBLIC_ALLOW_INDEX=true`.
- Demonstration passwords are shown on the sign-in page only while `DEMO_MODE` is not `false`.

Known gaps, also listed in `docs/LAUNCH-CHECKLIST.md`: the rate limiter is in-memory, there is no CSP, password reset needs email, and the order link with `?placed=1` is a bearer link for a guest.

## What a request does

1. A visitor adds a Glossed item. The action loads the variant, refuses it if the house is not active or the demonstration stock is too low, and writes a basket line at the catalogue price.
2. Checkout validates a South African address, reprices every line, applies a discount if it is still valid, adds packaging and delivery, and stores an unpaid order.
3. If an approved ambassador code was applied, a commission row is stored as pending.
4. The order page shows "not connected" for payment and says delivery is not booked.
5. Points are not added.

## Installed app and a future native app

The installed app is the same website. `src/app/manifest.ts` names it HER BRANDS, uses the blush theme, and points at the HB icons in `public/icons`, including maskable sizes. `public/sw.js` caches static files and the offline page. It does not cache the basket, checkout, account, orders, sign-in, staff, or API responses. Those stay on the network. The native apps, when they exist, should call `/api/v1` and the same server actions. They should not keep a second copy of prices, gift rules, or permissions.

## Environment

See `.env.example`. `SESSION_SECRET` must be at least 32 characters. `DATABASE_URL` points at the SQLite file relative to `prisma/schema.prisma`.

## Development order

1. This document, then the design system, header and homepage.
2. Catalogue, shop, brand and product pages.
3. Basket and unpaid checkout.
4. Accounts, wishlist, addresses.
5. Both gift builders.
6. Membership.
7. Ambassador and supplier portals, with approval.
8. Staff dashboard and permissions.
9. Legal pages, cookie banner, launch checklist.
10. Still to do, and not claimed as done: Shopify live data, a payment provider, a courier, email, the domain, and hosting.
