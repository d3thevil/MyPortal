# MyPortal

MyPortal is a responsive account portal with registration, sign-in, and a
protected profile dashboard.

- `frontend/`: Next.js, React, and Material UI
- `backend/`: Express, MongoDB, Argon2id password hashing, and server-side sessions

## Run locally

Use Node.js 22.13+ (within Node 22), npm, and a MongoDB database.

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
