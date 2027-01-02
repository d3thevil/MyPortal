# MyPortal

MyPortal is a personal dashboard for tasks, expenses, and everyday tools, built with Next.js, Express, and MongoDB.

## Run locally

Requires Node.js 22.13+ (22.x), npm, and MongoDB.

```sh
npm --prefix frontend ci
npm --prefix backend ci
cp -n backend/.env.example backend/.env
```

In `backend/.env`, set `MONGODB_URI` and a random `SESSION_SECRET` (at least 32 characters). For signup codes, set `BREVO_API_KEY` and `SIGNUP_EMAIL_FROM` to your Brevo API key and verified sender address.

Run these in separate terminals from the repository root:

```sh
npm --prefix backend run dev
npm --prefix frontend run dev
```

Open `http://localhost:3000`.
