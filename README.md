# MyPortal

MyPortal is a responsive account portal with registration, sign-in, and a
protected profile dashboard.

- `frontend/`: Next.js, React, and Material UI
- `backend/`: Express, MongoDB, Argon2id password hashing, and server-side sessions

## Signup email verification

Configure the backend environment (Render for production, `backend/.env` locally). Keep `SESSION_SECRET` (at least 32 random characters) and choose one delivery provider:

- **Brevo, no custom domain:** Verify your sender address (e.g. Gmail) in Brevo and enable transactional sending. Set `BREVO_API_KEY` to an API key, not an SMTP key. Replace `SIGNUP_EMAIL_FROM` with that verified email address, without a display name. Brevo may rewrite the displayed sender.
- **Resend:** Set `RESEND_API_KEY` and `SIGNUP_EMAIL_FROM` to a key and a sender on your verified Resend domain.

If both keys are set, Brevo takes priority. Failed sends are not retried through another provider. Restart the API after changes. Never commit keys. Missing delivery settings block new registrations, not existing logins.

Signup requests a code via `POST /api/auth/register/code` with `{email}`. Send the six-digit `code` with the registration fields to `POST /api/auth/register`. Codes expire after five minutes or five attempts. Requesting a replacement after 60 seconds invalidates the previous code. Test with a mailbox you control before deployment.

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
