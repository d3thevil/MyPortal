# MyPortal

MyPortal is an account portal built in phases. The repository has two independent
TypeScript applications and a shared Material UI theme for the frontend. The
backend requires a MongoDB connection string; the frontend needs no credentials.

| Application | Responsibility                                        | Local address           |
| ----------- | ----------------------------------------------------- | ----------------------- |
| `frontend/` | Next.js App Router, starting with the public homepage | `http://localhost:3000` |
| `backend/`  | Express REST API, starting with `GET /api/health`     | `http://localhost:5000` |

`backend/src/app.ts` mounts Express routers; `backend/src/server.ts` starts the
HTTP listener. Keeping those separate makes it possible to test routes without
starting the normal server process. The health endpoint checks that MongoDB
responds to a ping. The homepage and API are
tested independently for now; the same-origin proxy will be configured later.

## Local development

Use Node.js 22.13 or newer within the Node 22 line and npm. If you use `nvm`, run
`nvm install` and `nvm use` from the repository root. Verify with `node -v`.

Install from the repository root using the two lockfiles:

```sh
npm --prefix frontend ci
npm --prefix backend ci
```

Set up `backend/.env` as described in Phase 5 before starting Express. Run these
in separate terminals, both from the repository root:

```sh
npm --prefix frontend run dev
```

```sh
npm --prefix backend run dev
```

Open `http://localhost:3000` and run `curl -i http://localhost:5000/api/health`.
Expect HTTP 200 and `{"success":true,"data":{"status":"ok","database":"connected"}}` from the API.
If port 5000 is occupied, run `PORT=5001 npm --prefix backend run dev` on
macOS/Linux or copy `backend/.env.example` to `backend/.env` and set `PORT=5001`.
Then test the API on port 5001. Real `.env` files are ignored by Git.

## Phase 2: Material UI setup

The Next.js root layout uses Material UI's App Router cache provider to put
generated styles into the initial HTML. The client theme provider applies the
blue-and-white palette, typography, and component defaults from
`frontend/src/theme/theme.ts` to every page. The theme uses system fonts, so a
build doesn't need to fetch fonts from an external service.

After installing the updated frontend dependencies, open `http://localhost:3000`
and confirm that the welcome heading and blue dashboard icon appear in a white
card. Narrow the browser window to check that the card fits and text wraps
without horizontal scrolling. The full page designs come in Phase 3.

## Phase 3: Page and form previews

- `/`: Follow **Get Started** to the signup page, or use the shared navigation.
- `/signup`: Use test values to check required fields, email format, the
  12-character password minimum, and matching passwords. Toggle both password
  visibility controls.
- `/login`: Check email format and the required password. Follow the form's
  **Sign Up** link to switch pages.
- `/dashboard`: Sign in to see your profile and Logout button.

Try the pages at desktop and mobile widths. Registration and sign-in are now
connected as described below.

## Phase 4: Express API foundation

The health router handles `GET /api/health`. The app mounts it under `/api`,
limits auth JSON bodies to 16 KiB, and formats errors in one place. Successful
responses use `{ success: true, data }`; errors use
`{ success: false, error: { code, message } }`. Internal error details are not
returned to callers. The server validates `PORT` before listening.

With Express running on port 5001, try:

```sh
curl -i http://localhost:5001/api/health
curl -i http://localhost:5001/api/missing
```

Expect `200` and `404 NOT_FOUND`, respectively.

## Phase 5: MongoDB Atlas

1. Sign up or sign in to MongoDB Atlas, create a project, and deploy a **Free**
   cluster. You don't need to load sample data.
2. Create a dedicated password-based **database user** (not your Atlas account).
   Grant `readWrite` on the `myportal` database, not an all-databases admin role.
3. In the project's IP access list, add your current public IP. Avoid allowing
   access from anywhere; update the entry if your public IP changes.
4. On the cluster choose **Connect → Drivers → Node.js**. Copy the URI, fill in
   the database user's credentials, and put `/myportal` after the hostname and
   before the `?` options. Preserve the options. Percent-encode reserved
   characters in the username or password, not the entire URI.
5. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` there.
   Use `PORT=5001` if port 5000 is taken. Never commit the file, put the URI in
   the frontend, or share it in chat.
6. Start Express. It connects and initializes the unique email index before
   listening. Request `/api/health`: `200` with `database: "connected"` confirms
   MongoDB answered a ping. If the database becomes unreachable while Express
   is running, the endpoint returns `503 DATABASE_UNAVAILABLE`.

In Atlas, open the cluster's Data Explorer and select `myportal → users`.
The collection can be empty until Phase 6 registers a user. Session documents
won't exist until the session store is added in Phase 7.

## Phase 6: Registration

Run both applications and open `/signup` on the frontend. Submit a unique test
email and matching passwords of 12–128 characters. Successful registration
takes you to Sign In and displays a confirmation. Submit the same email again
(uppercase differences do not matter) to check the duplicate-email error.

Axios posts to `/api/auth/register` on the frontend origin. Next.js forwards
the request to Express, defaulting to `http://localhost:5001`. If Express uses a
different address, set `API_ORIGIN` in `frontend/.env.local` and restart dev or
rebuild for production. For deployment, set it to the backend HTTPS origin.

Express validates the input independently of the browser and stores an Argon2id
hash, not the password. MongoDB enforces email uniqueness. In Atlas Data
Explorer, find the account in `myportal → users`. The API omits the hash from its
response. Keep this setup local while security and deployment work continues.

## Phase 7: Sign-in and sessions

Set `SESSION_SECRET` in `backend/.env` to a random value (generate one locally
with `openssl rand -hex 32`). Keep it private and stable across restarts. Set
`APP_ORIGIN` only if you use a frontend origin other than `http://localhost:3000`.
Restart both servers. Sign in with an existing test account, refresh the
dashboard, then log out and revisit `/dashboard`. You should be redirected to
Sign In. Atlas Data Explorer shows active sessions in `myportal → sessions`.

Express verifies the Argon2id hash, regenerates the session ID, and saves the
session in MongoDB. The browser receives only an HTTP-only, SameSite=Lax cookie
with an eight-hour lifetime. `/api/auth/me` checks the server-side session;
logout deletes it and clears the cookie. Auth POST requests require the exact
frontend `Origin` and a custom header (no cross-origin access is enabled).
Login and registration have local per-IP limits. Production cookies require
HTTPS; proxy trust and rate limits must also be verified before deployment.

## Phase 8: Protected profile dashboard

The frontend's React authentication context loads `/api/auth/me` on startup
and rechecks it when the window regains focus. The dashboard and navigation use
that shared state. Express remains responsible for checking the session and
returns `401` without a valid one. Profile data stays in memory only.

Sign in and confirm that the dashboard shows your name, email, account creation
date, and avatar. Refresh, then log out and revisit `/dashboard`. You should be
redirected to Sign In without seeing the profile. A connection failure offers a
retry instead of treating you as signed out.

## Phase 9: Security and validation

Helmet adds security headers to Express API responses. Auth writes require
the configured `APP_ORIGIN`, `X-MyPortal-Request: 1`, and JSON. The frontend
sends requests through the same-origin proxy, so the API does not enable
cross-origin access or require a separate CSRF token endpoint.

Express rejects unexpected login and registration fields, non-string
credentials, malformed JSON, compressed bodies, and bodies above 16 KiB.
Login and registration have separate in-memory limits (20 and 10 requests
per 15 minutes per IP, respectively). Verify the effective client IP and
secure cookies through the hosting proxies before going live; in-memory
limit counters are not shared across instances and reset on restart.

## Checks and production builds

Run the following in each application directory:

```sh
npm run lint
npm run typecheck
npm run format:check
npm run build
npm start
```

Use `npm run format` to apply formatting. Stop your dev servers before running the
production servers on the same ports.

## Phase 11: Deployment

1. Create an empty private `myportal` repository on GitHub. Stage your local
   files, inspect `git diff --cached --name-only`, and confirm only the blank
   environment templates, not real `.env` files, are staged. Commit and push
   `main` using the remote URL GitHub provides.
2. In Atlas, create a dedicated database user with `readWrite` on a separate
   `myportal_live` database. Use a new password and put `/myportal_live` in the
   Drivers URI before its query options. Never reuse exposed credentials.
3. On Render, create a Node Web Service from `main`, root directory `backend`.
   Build with `npm ci --include=dev && npm run build`, start with `npm start`,
   and set the health check path to `/api/health`. Set `NODE_VERSION` to `22`,
   `NODE_ENV` to `production`, `MONGODB_URI` to the live URI, and `SESSION_SECRET`
   to a fresh value generated with `openssl rand -hex 32`. Leave `PORT` to Render.
   For the first deploy only, set `APP_ORIGIN=https://example.com`.
4. Allowlist the service's outbound IP ranges in Atlas, not `0.0.0.0/0`. If
   Render's first startup failed before the ranges were added, redeploy it.
   Open the Render HTTPS URL with `/api/health` and check `database: connected`.
5. On Vercel, import the same repository. Use root directory `frontend`, the
   Next.js preset, and Node.js 22. For Production, set `API_ORIGIN` to the Render
   HTTPS origin (no path). Deploy. If `API_ORIGIN` changes, redeploy Vercel.
6. Copy the stable Vercel production origin and replace Render's temporary
   `APP_ORIGIN` with it (no trailing slash). Redeploy Render. Do not put the
   database URI or session secret in Vercel.
7. Open `/api/health` on the Vercel domain, then test signup, login, dashboard
   refresh, logout, and a logged-out visit to `/dashboard`. In browser developer
   tools verify `myportal.sid` is Secure, HttpOnly, and SameSite=Lax. Verify rate
   limits and effective client IP handling through the deployed proxy before
   inviting users. Repeat the flow on a phone using the Vercel production URL.

Keep this as a personal demo until these checks pass. Free Render services can
sleep when idle, so the first request may be slow. Future pushes to `main` can
trigger deployments when automatic deployment is enabled on each host.
