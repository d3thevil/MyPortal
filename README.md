# MyPortal

MyPortal is a responsive account portal with registration, sign-in, and a
protected profile dashboard.

- `frontend/`: Next.js, React, and Material UI
- `backend/`: Express, MongoDB, Argon2id password hashing, and server-side sessions

## Run locally

Use Node.js 22.13+ (within Node 22), npm, and a MongoDB database.

### Expense Tracker

Sign in and open `/expenses`. Entries use local calendar dates and integer minor units. Each account has separate monthly views for INR, USD, EUR and GBP. Monthly net is entered income minus expenses, not an account balance. Targets are optional per month and currency. CSV exports the filtered list; use Print / PDF for a printable report. Entries are manual; no bank connection or automatic charges.

The API initializes the `ledgerentries` and `monthlyplans` collections and indexes on startup using the existing MongoDB connection. No backfill is needed. Deploy the backend with the frontend. From `backend`, run `node --import tsx --test test/expenses.test.ts`. Set `EXPENSE_TEST_URI` to an isolated MongoDB server to run the API isolation test; it creates and drops a unique `expense_test_*` database.

```sh
npm --prefix frontend ci
npm --prefix backend ci
cp backend/.env.example backend/.env
```

In `backend/.env`, set `PORT=5001`, your development `MONGODB_URI`, and a
random `SESSION_SECRET` (generate one with `openssl rand -hex 32`). Keep
`APP_ORIGIN=http://localhost:3000`. Never commit real environment files.

Run these in separate terminals from the repository root:

```sh
npm --prefix backend run dev
npm --prefix frontend run dev
```

Open `http://localhost:3000`. The frontend proxies `/api` to port `5001` by default.

## Signed-in demo shop

Use a transaction-capable MongoDB deployment (Atlas or a replica set). Add inventory records with `sku`, `priceCents` (integer USD cents), and `stock` to `shopproducts`. Link each matching Shop Product to the Contentful Shop Page with slug `shop` and publish the image, product, and page. The public PDF tools do not require a shopping account.

Sign in, open **Demo Shop**, add products, and continue to checkout. **Use sample address** fills the form with fictional details. COD is simulated: there is no payment capture, fulfillment or shipping integration. The cart is held in page memory; submitted orders and stock changes persist in MongoDB. Receipt URLs are accessible only to the account that placed the order.

The server validates quantities, takes prices from the catalog, decrements stock conditionally, and saves the receipt in the same transaction. Retrying the same checkout key returns the original receipt. For tests, run `cd backend && node --import tsx --test test/shop.test.ts`. Set `SHOP_TEST_URI` to an isolated test replica-set connection to also run concurrency and rollback checks; the suite creates and drops a uniquely named `shop_test_*` database.
