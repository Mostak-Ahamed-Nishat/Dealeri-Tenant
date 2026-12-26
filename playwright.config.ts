import { defineConfig, devices } from "@playwright/test";

// E2E_PORT lets a machine where 3401 is taken (Windows can hand it out as an outgoing port) use another one.
const PORT = Number(process.env.E2E_PORT ?? 3401);
// E2E_REAL=1: run the real-backend flow (e2e/signup-flow.spec.ts). Needs the dev server, because only `next dev` proxies /api to
// API_URL, and the host `localhost` because the backend only allows the Origin http://localhost:3401.
const real = process.env.E2E_REAL === "1";
const HOST = real ? "localhost" : "127.0.0.1";

// Smoke tests against the production build (`pnpm build` first). The API is not needed: pages must render without it.
export default defineConfig({
  testDir: "e2e",
  // `next dev` compiles each route on first visit, so the real flow needs more patience than the smoke tests.
  expect: { timeout: real ? 20_000 : 5_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: `http://${HOST}:${PORT}`, trace: "retain-on-failure" },
  projects: [
    {
      name: "mobile-360",
      use: { ...devices["Desktop Chrome"], viewport: { width: 360, height: 780 }, hasTouch: true },
    },
    { name: "desktop-1280", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
  ],
  webServer: real
    ? {
        command: `pnpm exec next dev --port ${PORT} --hostname 0.0.0.0`,
        url: `http://${HOST}:${PORT}/healthz`,
        reuseExistingServer: true,
        timeout: 180_000,
        env: { API_URL: process.env.API_URL ?? "http://localhost:4500" },
      }
    : {
        command: `pnpm exec next start --port ${PORT}`,
        url: `http://127.0.0.1:${PORT}/healthz`,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        env: { ENABLE_INTERNAL_UI: "true", API_URL: process.env.API_URL ?? "http://127.0.0.1:9" },
      },
});
