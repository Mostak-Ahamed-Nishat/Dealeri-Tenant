# CLAUDE.md — tenant

Rules + current state live in `docs/CLAUDE.md` (sibling repo) — read that first, always.

This repo: Dealer app + field PWA (app.dealeri.com), Next.js. Port 3401.

Repo-specific gotchas only (nothing that belongs in the master):
- Run `pnpm api:types` after any backend DTO/route change to regenerate `lib/api/schema.d.ts`.
- `/internal/ui` component gallery is dev-only — gated off unless `ENABLE_INTERNAL_UI=true`.
