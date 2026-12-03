# HER BRANDS

A mobile-first shop for HER BRANDS (PTY) LTD. Glossed by Her is the open house. The other houses are coming soon. One basket covers every house.

This repository is a demonstration. Products, prices and stock are sample data. Shopify, payments, delivery booking and email are not connected. Checkout saves an unpaid order and says so.

## Run it

```bash
cp .env.example .env
npm install
npm run dev
```

Open http://127.0.0.1:43123

`npm test` runs the pricing, rewards and catalogue checks. `npm run build` makes a production build.

## Demonstration sign-in

Shown on the sign-in page only while `DEMO_MODE` is not `false`. Password: `DemoHouse!2026`

- `customer@demo.herbrands.test`
- `admin@demo.herbrands.test`
- `ambassador@demo.herbrands.test`
- `supplier@demo.herbrands.test`

Also seeded: merchandiser, support, finance, and pending ambassador and supplier accounts, at the same password, on `@demo.herbrands.test`.

## Brand files

Put the owner's logo files in `/agent/uploads` and run:

```bash
npm run brand:assets
```

That copies the master logo, the Glow logo and the Glossed artwork into `public/brand`, and builds a header crop plus the icon. The portfolio board is stored in `brand-assets/reference` and is not served.

## Read next

- `docs/ARCHITECTURE.md` for the split between the site, the application layer, the database and Shopify.
- `docs/LAUNCH-CHECKLIST.md` for what is still unfinished and which accounts to open.
