import { execFileSync } from "node:child_process";
import { expect, test, type APIRequestContext } from "@playwright/test";

// REAL flow against the running local backend + worker (no mocks): signup -> OTP -> business -> plan -> (payment) -> status.
// Needs: backend api + worker running, the tenant dev server proxying /api (E2E_REAL=1 starts it), Docker Redis for the OTP.
// How to run: tenant/README.md "Local testing of signup". Skips with a message when the backend is not reachable.

const REDIS_CONTAINER = process.env.E2E_REDIS_CONTAINER ?? "dealeri-backend-redis-1";
// Local dev ops user of the backend compose Redis (backend/.env.example). Never a production credential.
const REDIS_OPS_PASSWORD = process.env.E2E_REDIS_OPS_PASSWORD ?? "change-me-redis-ops-local-only";

/** Reads the newest OTP SMS for this phone from the dev outbox (Redis list `dev:sms-outbox`, written by the worker). */
function readOtp(localPhone: string): string | null {
  const raw = execFileSync(
    "docker",
    ["exec", REDIS_CONTAINER, "redis-cli", "--no-auth-warning", "--user", "dealeri_ops", "--pass", REDIS_OPS_PASSWORD, "LRANGE", "dev:sms-outbox", "0", "50"],
    { encoding: "utf8" },
  );
  for (const line of raw.split(/\r?\n/)) {
    if (!line.startsWith("{")) continue;
    const msg = JSON.parse(line) as { to?: string; body?: string; kind?: string };
    if (msg.to === `+88${localPhone}` && msg.kind === "otp") return /(\d{6})/.exec(msg.body ?? "")?.[1] ?? null;
  }
  return null;
}

async function backendReachable(request: APIRequestContext): Promise<boolean> {
  try {
    return (await request.get("/api/health", { timeout: 5000 })).ok();
  } catch {
    return false;
  }
}

test("owner signs up, verifies, sets up the business, picks a plan and reaches the status page", async ({ page, request, context, baseURL }, info) => {
  test.skip(info.project.name !== "desktop-1280", "one real signup per run is enough");
  test.skip(!(await backendReachable(request)), "backend not reachable through the app at /api: start backend + worker and run with E2E_REAL=1 (see README)");
  test.setTimeout(120_000);

  await context.addCookies([{ name: "NEXT_LOCALE", value: "en", url: baseURL ?? "http://localhost:3401" }]);
  // Random phone per run: the number must not already be an account.
  const phone = `017${Math.floor(10_000_000 + Math.random() * 89_999_999)}`;
  const password = `Dealeri-${Math.random().toString(36).slice(2, 10)}-9X`;

  // No session: the home page sends us to signup.
  await page.goto("/");
  await expect(page).toHaveURL(/\/signup$/);

  await page.getByLabel("Your name").fill("E2E Owner");
  await page.getByLabel("Mobile number").fill(phone);
  await page.getByLabel("Password").fill(password);
  await page.getByLabel("I accept the terms").check();
  await page.getByLabel("I have read the privacy policy").check();
  await page.getByRole("button", { name: "Send code" }).click();
  await expect(page).toHaveURL(/\/signup\/verify$/);

  // The worker writes the SMS into the dev outbox shortly after the request.
  await expect.poll(() => readOtp(phone), { timeout: 30_000, intervals: [500, 1000, 2000] }).not.toBeNull();
  const otp = readOtp(phone) as string;

  // A wrong code shows how many attempts are left.
  await page.getByLabel("6-digit code").fill(otp === "111111" ? "222222" : "111111");
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page.locator('[data-slot="form-error"]')).toContainText(/\d+ attempts left/);

  await page.getByLabel("6-digit code").fill(otp);
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page).toHaveURL(/\/onboarding\/business$/);

  await page.getByLabel("Business name").fill("E2E Traders");
  await page.getByRole("combobox", { name: "Business type" }).click();
  await page.getByRole("option", { name: "Distributor" }).click();
  await page.getByRole("combobox", { name: "Division" }).click();
  await page.getByRole("option", { name: "Dhaka" }).click();
  await page.getByRole("combobox", { name: "District" }).click();
  await page.getByRole("option", { name: "Gazipur" }).click();
  await page.getByLabel("Address").fill("1 Test Road, Tongi");
  await page.getByRole("button", { name: "Save and continue" }).click();
  await expect(page).toHaveURL(/\/onboarding\/plan$/);

  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Confirm plan" }).click();
  await page.waitForURL(/\/onboarding\/(payment|status)$/);

  // manual_trxid mode adds the payment step; pending_review (the default) goes straight to the status page.
  if (page.url().endsWith("/onboarding/payment")) {
    await page.getByRole("combobox", { name: "Payment method" }).click();
    await page.getByRole("option", { name: "bKash" }).click();
    await page.getByLabel("TrxID").fill(`E2E${Date.now().toString(36).toUpperCase()}`);
    await page.getByLabel("Number you sent from").fill(phone);
    await page.getByRole("button", { name: "Submit" }).click();
  }
  await expect(page).toHaveURL(/\/onboarding\/status$/);
  await expect(page.locator('[data-view="waiting"]')).toBeVisible();

  // The poll sends If-None-Match itself (the response is no-store) and gets 304 while nothing changed.
  const notModified = await page.waitForResponse(
    (r) => r.url().includes("/api/v1/onboarding/status") && r.status() === 304,
    { timeout: 40_000 },
  );
  expect(notModified.request().headers()["if-none-match"]).toBeTruthy();

  // The session survives a reload: still logged in, still routed to the right step.
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding\/status$/);
  await page.reload();
  await expect(page.locator('[data-view="waiting"]')).toBeVisible();
});
