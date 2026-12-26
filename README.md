# tenant

**app.dealeri.com** — Dealer app: owner/office desktop and SR/DSR/warehouse mobile PWA. **Next.js 16** (App Router, Turbopack). Talks to backend over HTTP only (`API_URL`); renders a status page when the backend is unreachable.

> **Status (2026-12-18):** Module 0 shell. Design tokens, bn/en i18n (cookie), dark mode, app shell (desktop sidebar + mobile bottom tabs), all core components from docs/04, `/internal/ui` gallery, installable PWA. **Module 1 simple (unstyled) pages: signup to onboarding status, wired to the real backend** (see below). Login, logout, password reset are not built on the backend yet.

## Running

```powershell
corepack enable
pnpm install
Copy-Item .env.example .env
pnpm dev              # Docker, hot reload → http://localhost:3401
# or directly: pnpm start:dev
```

Backend is a separate repo. When running locally (`pnpm dev` in `../backend`), this app looks for it at `http://host.docker.internal:4400`. In dev, browser requests to `/api/*` are proxied to `API_URL`; in production Traefik routes `/api` to the backend on the same host.

| Route | What |
| --- | --- |
| `/` | Session router: `GET /me`, then signup / the onboarding step / the active summary |
| `/signup`, `/signup/verify` | Owner signup: E2 start, E4 verify, E3 resend |
| `/onboarding/business`, `/plan`, `/payment`, `/status` | E14; E15 + E16; E17 (manual_trxid mode only); E18 (15 s poll with `If-None-Match`) |
| `/plans` | Public plans and prices (E1) |
| `/internal/ui` | All components, 6 screen states, bn/en, light/dark. Returns 404 in production unless `ENABLE_INTERNAL_UI=true` |
| `/login` | Placeholder (backend login is not built yet) |
| `/healthz` | Liveness check (does not call the API) |
| `/~offline` | Service worker offline fallback page |

| Command | What it does |
| --- | --- |
| `pnpm lint` · `pnpm typecheck` · `pnpm build` | Verify · build |
| `pnpm test` | Vitest (component and format tests) |
| `pnpm test:e2e` | Playwright smoke at 360px and 1280px (requires `pnpm build` first; first run: `pnpm exec playwright install chromium`) |
| `pnpm api:types` | Regenerate `lib/api/schema.d.ts` from backend OpenAPI (backend must be running, or pass `pnpm api:types <url>`) |
| `pnpm prod:build` | Build the production Docker image locally |

## Local testing of signup

Unstyled Module 1 pages talk to the **real** backend (no mock data). Endpoint contract: `../backend/specs/001-auth-tenant-subscription/contracts/tenant-api.md`.

1. Infra (Postgres + Redis): `cd ../backend && pnpm dev:infra`. Migrate/seed once if the DB is empty (`pnpm db:migrate && pnpm db:seed`, so plans exist).
2. Build and start the backend API **and the worker** (the worker sends the OTP SMS into the dev outbox). Windows excludes TCP ports 4364-4463, so 4400 cannot be bound there; use 4500:
   ```powershell
   cd ../backend; pnpm build
   $env:PORT=4500; $env:TENANT_HOST="localhost:4500"; $env:COOKIE_SECURE="false"; node --env-file=.env dist/main.js
   node --env-file=.env dist/worker.js        # second terminal
   ```
   `TENANT_HOST` must equal the host the API sees (the dev proxy sends `localhost:4500`); `COOKIE_SECURE=false` because plain http cannot hold `__Host-` cookies; the browser Origin (`http://localhost:3401`) must be in `TENANT_CORS_ORIGINS` or `CORS_ORIGINS` (the backend `.env.example` already has it). Turnstile runs in test mode (`TURNSTILE_TEST_MODE=true`).
3. Tenant: set `API_URL=http://localhost:4500` in `.env`, then `pnpm start:dev` and open http://localhost:3401/ (it sends you to `/signup`). Only the dev server proxies `/api` to `API_URL`.
4. Read the OTP (the API never returns it). The worker stores each SMS in the Redis list `dev:sms-outbox`, newest first:
   ```powershell
   docker exec dealeri-backend-redis-1 redis-cli --user dealeri_ops --pass change-me-redis-ops-local-only LRANGE dev:sms-outbox 0 3
   ```
   The code is the 6 digits in `body`. (`pnpm sms:outbox` in the backend is listed in package.json but its source file does not exist yet.) The ops password is the local dev value from `backend/.env.example`.
5. After verify you are logged in (cookie). Reload `/`: you land on the current onboarding step. In the default `billing.mode = pending_review` the plan step goes straight to `/onboarding/status`; `/onboarding/payment` only opens in `manual_trxid` mode.

Placeholders to replace later: the captcha token comes from `NEXT_PUBLIC_TURNSTILE_TEST_TOKEN` (default `pass-dev`, accepted only by the backend test mode) until the real Turnstile widget is built; the terms version comes from `NEXT_PUBLIC_TERMS_VERSION` (default `draft-2026-12`, the backend `terms.currentVersion` default) because the backend has no public endpoint for it.

### Real end-to-end test

`e2e/signup-flow.spec.ts` drives signup, OTP (read from the outbox through `docker exec`), business, plan, payment (if manual_trxid) and status in a real browser, including the `If-None-Match` 304 poll and a reload that must stay logged in. It skips with a message when `/api/health` is not reachable through the app.

```powershell
$env:E2E_REAL="1"            # starts `next dev` with API_URL (default http://localhost:4500), host localhost
pnpm exec playwright test e2e/signup-flow.spec.ts --project=desktop-1280
```

Optional: `E2E_PORT` (another tenant port; then add `http://localhost:<port>` to the backend `TENANT_CORS_ORIGINS`), `API_URL`, `E2E_REDIS_CONTAINER` (default `dealeri-backend-redis-1`), `E2E_REDIS_OPS_PASSWORD`.

## Folder structure

```
app/                    routes; app/globals.css (Tailwind 4 + token mapping + fonts)
  internal/ui/          component gallery (dev only)
  serwist/[path]/       service worker build (app/sw.ts → /serwist/sw.js)
  pwa-icon/[size]/      PNG icon (placeholder text logo, OQ-08)
components/ui/          shadcn/ui base + Dealeri components (kebab-case, each < 400 lines)
components/             app-shell, theme-toggle, locale-switcher, providers, status-page
hooks/                  use-online-status, use-mounted
i18n/                   next-intl config (locale cookie `NEXT_LOCALE`, no locale in URL)
messages/{bn,en}/       one file per namespace (common, shell, ui); new module = new namespace
lib/                    api client (openapi-fetch), format (money/quantity), nav, brand, utils
styles/tokens.css       design tokens — exact copy of docs/04-design-system.md §2
public/fonts/           Noto Sans Bengali (Bengali subset) + Inter (Latin), self-hosted, OFL
e2e/                    Playwright smoke tests
```

## Rules (do not break)

1. **Tokens only for colour.** Writing hex in a component fails lint (exception: `lib/brand.ts` for manifest/icon — CSS variables can't be read there). To change a token, update the docs repo master first, then copy here.
2. **Status = colour + icon + word** (`StatusPill` requires `label`). Never convey state by colour alone.
3. **Touch targets ≥ 44px**, primary field button ≥ 52px (`<Button size="field">`). One primary action per page.
4. **No tables on mobile** — use `ResponsiveList` (table on desktop, card list on mobile).
5. **Money comes from the API as integer poisha.** Display only via `MoneyText` / `formatMoney`. No money arithmetic in the frontend.
6. **All text via i18n keys** (`bn` is primary, `en` same shape). No native `alert/confirm` (lint blocks it) — use `ConfirmDialog`.
7. **API types from `lib/api/schema.d.ts` only.** After a backend change run `pnpm api:types`, then `pnpm typecheck`.
8. **Service worker never caches `/api/*`** (tenant data and financial figures must not persist on shared phones). Offline queue is a later phase.
9. Add a nav entry in `lib/nav.ts` only when the route's first screen exists (from Module 1 onward, gated by permission).

## Deployment

- **Image:** `Dockerfile` `runner` target (Next.js standalone, non-root, healthcheck). `NEXT_OUTPUT=standalone` is set at build time.
- **CI:** `ci.yml` (audit → lint → typecheck → test → build → E2E); `image.yml` → GHCR → Coolify webhook (skipped if secrets missing). Neither has run on GitHub yet.
- **Coolify env vars:** `API_URL` (backend URL for server-side calls), optionally `ENABLE_INTERNAL_UI`.
