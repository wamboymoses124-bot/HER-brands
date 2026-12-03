# Launch checklist

This preview is a demonstration shop. Do not tell customers that payment, delivery, accounts on a live domain, or Shopify are working. They are not.

## Unfinished

- Shopify catalogue, inventory, cart, checkout and order status. The adapter file exists and is unused. Credentials are empty. The pages still read the local demonstration catalogue.
- Payments. Yoco, PayFast and Ozow are not connected. Checkout cannot take money and cannot mark an order paid.
- Courier booking and live tracking. The delivery fee is a setting only.
- Email. `hello@herbrands.co.za` is not connected. Contact messages, password reset, loyalty notices and order mail stay on the server.
- Domain `herbrands.co.za` and hosting. This preview is the local app only.
- Company details still in square brackets: registration number, VAT, physical address, postal address, telephone, information officer.
- The public legal pages now use the owner's pack (company information, terms, privacy, cookies, returns, delivery, personalised products, downloads, membership, safety and limited editions). Placeholders in square brackets are still empty. The pack's site-plan notes and source list are not published. Have the live pages read for the company before launch.
- Public holidays are not included in the 20-business-day loyalty notice.
- Login rate limiting is in memory only.
- No content security policy yet.
- Guest order links that include `?placed=1` act as a private link. Replace that with a signed, expiring token before launch.
- Password reset.
- A real iOS and Android app. `/api/v1` is only a read-only start.
- Brand logos other than the master mark, Glow by Her, and the Glossed artwork. The other houses use monograms.
- Little Blossoms Academy must stay off the site, including image crops from the mood board.
- Do not publish "Cruelty-Free" as a Glossed claim until the owner verifies it. It is not in the page copy. It may still be visible inside the supplied artwork.

## Accounts to open

- Shopify store, with the Storefront API token and the Admin API token stored as environment variables on the server.
- A South African payment provider (Yoco, PayFast or Ozow) through Shopify. Do not collect card numbers on this site.
- A nationwide courier, with the account number and the collection address.
- Domain `herbrands.co.za`, DNS, and TLS.
- Mailbox `hello@herbrands.co.za`.
- Hosting for the Next.js app and a managed database (the local file is SQLite).
- POPIA information officer, and the operator agreements for Shopify, payments, courier and email.

## Environment before go-live

- `DEMO_MODE=false` so demonstration passwords are not shown.
- `NEXT_PUBLIC_ALLOW_INDEX=true` only when the catalogue is real.
- `COMMERCE_PROVIDER=shopify` only after a real product, cart and unpaid-or-test order have been verified.
- Replace `SESSION_SECRET`.
- Remove the seeded demonstration users, or change every password.
- Move `DATABASE_URL` to the hosted database and use Prisma migrations instead of `db push` alone.

## Security checks

- Confirm no Shopify token, payment secret or session secret is in client code or in git.
- Confirm card fields do not exist.
- Confirm marketing cookies and the registration marketing box start unticked.
- Confirm a customer cannot open `/admin`, and a pending ambassador cannot open ambassador tools.
- Confirm a supplier document URL returns nothing to another customer.
- Confirm an order's `paymentStatus` stays `not_connected` until the payment provider sends a confirmed result.
- Confirm points still cannot be redeemed for cash.
- Confirm a loyalty rule change does not apply before the notice date.
- Run `npm test` and a production build.
- Fill the legal placeholders and remove the demonstration ribbon only when the items above are true.
