# tenant

**app.dealeri.com** — ডিলারের app: মালিক/অফিসের desktop আর SR/DSR/গুদামের mobile PWA। **Next.js 16** (App Router, Turbopack)। backend-এর সাথে কথা বলে শুধু HTTP দিয়ে (`API_URL`); backend বন্ধ থাকলেও app চলে এবং সেটা জানায়।

> **অবস্থা (১৮ ডিসেম্বর ২০২৬):** Module 0 shell। design token, বাংলা/English (cookie), dark mode, app shell (desktop sidebar + mobile bottom tab), docs/04-এর সব core component, `/internal/ui` gallery, installable PWA। **কোনো business screen নেই।**

## চালানো

```powershell
corepack enable
pnpm install
Copy-Item .env.example .env
pnpm dev              # Docker-এ, hot reload → http://localhost:3401
# অথবা সরাসরি: pnpm start:dev
```

backend আলাদা repo; এই কম্পিউটারে চালালে (`../backend`-এ `pnpm dev`) app নিজেই `http://host.docker.internal:4400`-এ খোঁজে। dev-এ browser থেকে `/api/*` → `API_URL`-এ proxy হয়; production-এ Traefik একই host-এ `/api` backend-এ পাঠায়।

| ঠিকানা         | কী                                                                                                               |
| -------------- | ---------------------------------------------------------------------------------------------------------------- |
| `/`            | কাঠামো যাচাইয়ের পাতা (Next.js + API অবস্থা)                                                                       |
| `/internal/ui` | সব component, ৬টা screen state, বাংলা/English, লাইট/ডার্ক। production-এ 404 (`ENABLE_INTERNAL_UI=true` দিলে খোলে) |
| `/login`       | Module 1-এর জন্য রাখা route                                                                                       |
| `/healthz`     | liveness (API ডাকে না)                                                                                           |
| `/~offline`    | service worker-এর offline পাতা                                                                                   |

| কমান্ড                                         | কাজ                                                                                                     |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `pnpm lint` · `pnpm typecheck` · `pnpm build` | যাচাই · build                                                                                           |
| `pnpm test`                                   | Vitest (component, format)                                                                              |
| `pnpm test:e2e`                               | Playwright smoke, 360px ও 1280px (`pnpm build`-এর পরে; প্রথমবার `pnpm exec playwright install chromium`) |
| `pnpm api:types`                              | backend-এর OpenAPI থেকে `lib/api/schema.d.ts` (backend চালু থাকতে হবে, বা `pnpm api:types <url>`)        |
| `pnpm prod:build`                             | production image নিজের কম্পিউটারে                                                                        |

## ফোল্ডার

```
app/                    route; app/globals.css (Tailwind 4 + token mapping + font)
  internal/ui/          component gallery (dev only)
  serwist/[path]/       service worker build (app/sw.ts → /serwist/sw.js)
  pwa-icon/[size]/      PNG icon (অস্থায়ী text logo, OQ-08)
components/ui/          shadcn/ui ভিত্তি + Dealeri component (kebab-case, প্রতিটা < 400 লাইন)
components/             app-shell, theme-toggle, locale-switcher, providers, status-page
hooks/                  use-online-status, use-mounted
i18n/                   next-intl config (locale cookie `NEXT_LOCALE`, URL-এ locale নেই)
messages/{bn,en}/       এক namespace এক ফাইল (common, shell, ui); নতুন module নতুন namespace
lib/                    api client (openapi-fetch), format (টাকা/পরিমাণ), nav, brand, utils
styles/tokens.css       design token — docs repo-র 04-design-system.md §2-এর হুবহু কপি
public/fonts/           Noto Sans Bengali (Bengali subset) + Inter (Latin), নিজের server থেকে, OFL
e2e/                    Playwright smoke
```

## নিয়ম (ভাঙবেন না)

1. **রং শুধু token থেকে।** component-এ hex লিখলে lint আটকায় (ব্যতিক্রম শুধু `lib/brand.ts`: manifest/icon CSS variable পড়তে পারে না)। token বদলাতে আগে docs repo-র master, তারপর এখানে কপি।
2. **status = রং + icon + শব্দ** (`StatusPill`-এ `label` বাধ্যতামূলক)। শুধু রং দিয়ে অবস্থা নয়।
3. **touch target ≥44px**, field-এর প্রধান বাটন ≥52px (`<Button size="field">`)। এক পাতায় একটাই primary।
4. **mobile-এ table নয়** — `ResponsiveList` (desktop table, mobile card)।
5. **টাকা API থেকে integer পয়সা** হিসেবে আসে; শুধু `MoneyText`/`formatMoney` দিয়ে দেখান (`৳ 12,345.50`, Latin অঙ্ক, লাখ-কোটি grouping)। frontend-এ টাকার হিসাব নয়।
6. **সব লেখা i18n key দিয়ে** (`bn` মূল, `en` একই আকারের)। native `alert/confirm` নিষেধ (lint আটকায়) — `ConfirmDialog`।
7. **API type শুধু `lib/api/schema.d.ts` থেকে।** backend বদলালে `pnpm api:types`, তারপর typecheck।
8. **service worker `/api/*` কখনো cache করে না** (tenant data, খরচ/লাভ shared phone-এ জমবে না)। offline queue পরের phase-এ।
9. nav-এ শুধু যে route আছে সেটাই; module-এর প্রথম screen এলে `lib/nav.ts`-এ যোগ (Module 1 থেকে permission দেখে)।

## ডিপ্লয়

- **image:** `Dockerfile`-এর `runner` target (Next.js standalone, non-root, healthcheck)। build-এ `NEXT_OUTPUT=standalone` সেট হয়।
- **CI:** `ci.yml` (audit → lint → typecheck → test → build → E2E); `image.yml` → GHCR → Coolify webhook (secret না থাকলে বাদ)। দুটোই এখনো GitHub-এ চালানো হয়নি।
- **Coolify env:** `API_URL` (server-side call-এর জন্য backend-এর ঠিকানা), দরকারে `ENABLE_INTERNAL_UI`।
