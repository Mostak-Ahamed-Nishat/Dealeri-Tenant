# tenant

**app.dealeri.com** — Dealer app: owner/office desktop and SR/DSR/warehouse mobile PWA. **Next.js 16** (App Router, Turbopack). Talks to backend over HTTP only (`API_URL`); renders a status page when the backend is unreachable.

> **Status (2026-12-18):** Module 0 shell. Design tokens, bn/en i18n (cookie), dark mode, app shell (desktop sidebar + mobile bottom tabs), all core components from docs/04, `/internal/ui` gallery, installable PWA. **No business screens yet.**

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
| `/` | Status page (Next.js + API health) |
| `/internal/ui` | All components, 6 screen states, bn/en, light/dark. Returns 404 in production unless `ENABLE_INTERNAL_UI=true` |
| `/login` | Placeholder for Module 1 |
| `/healthz` | Liveness check (does not call the API) |
| `/~offline` | Service worker offline fallback page |

| Command | What it does |
| --- | --- |
| `pnpm lint` · `pnpm typecheck` · `pnpm build` | Verify · build |
| `pnpm test` | Vitest (component and format tests) |
| `pnpm test:e2e` | Playwright smoke at 360px and 1280px (requires `pnpm build` first; first run: `pnpm exec playwright install chromium`) |
| `pnpm api:types` | Regenerate `lib/api/schema.d.ts` from backend OpenAPI (backend must be running, or pass `pnpm api:types <url>`) |
| `pnpm prod:build` | Build the production Docker image locally |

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
