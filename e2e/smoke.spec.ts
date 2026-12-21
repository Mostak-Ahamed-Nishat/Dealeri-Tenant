import { expect, test, type Page } from "@playwright/test";

async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

test.beforeEach(async ({ context }) => {
  await context.clearCookies();
});

test("liveness never depends on the API", async ({ request }) => {
  const res = await request.get("/healthz");
  expect(res.ok()).toBe(true);
  expect(await res.json()).toEqual({ status: "ok", service: "tenant" });
});

test("home renders in Bangla even when the API is unreachable", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.getByRole("heading", { name: "tenant চলছে" })).toBeVisible();
  await expect(page.getByText("পাওয়া যাচ্ছে না — তবু এই app চলছে")).toBeVisible();
  await expectNoHorizontalScroll(page);
});

test("UI kit renders every section without horizontal scroll", async ({ page }) => {
  await page.goto("/internal/ui");
  await expect(page.getByRole("heading", { level: 1, name: "UI kit" })).toBeVisible();
  for (const name of ["বাটন", "ইনপুট", "টাকা ও পরিমাণ", "স্ট্যাটাস", "তালিকা ও টেবিল", "পাতার ৬টা অবস্থা", "লেআউট"]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }
  await expect(page.getByText("৳ 12,345.50").first()).toBeVisible();
  await expectNoHorizontalScroll(page);
});

test("navigation adapts: sidebar on desktop, bottom tabs on mobile", async ({ page }, info) => {
  await page.goto("/internal/ui");
  const mobile = info.project.name === "mobile-360";
  await expect(page.locator("aside")).toBeVisible({ visible: !mobile });
  await expect(page.getByRole("button", { name: "আরো", exact: true })).toBeVisible({ visible: mobile });
  // Tables only on desktop; cards on mobile (docs/04 §5).
  await expect(page.locator('[data-slot="data-table"]').first()).toBeVisible({ visible: !mobile });
});

test("dark mode and English switch without a reload", async ({ page }, info) => {
  await page.goto("/internal/ui");
  if (info.project.name === "mobile-360") await page.getByRole("button", { name: "আরো", exact: true }).click();
  const panel = info.project.name === "mobile-360" ? page.getByRole("dialog") : page.locator("aside");

  await panel.getByRole("radio", { name: "ডার্ক" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await panel.getByRole("radio", { name: "English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  if (info.project.name === "mobile-360") await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { level: 2, name: "Buttons" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("the web manifest makes the app installable", async ({ request }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({ start_url: "/", display: "standalone" });
  for (const icon of manifest.icons as { src: string }[]) {
    const res = await request.get(icon.src);
    expect(res.headers()["content-type"]).toContain("image/png");
  }
  expect((await request.get("/serwist/sw.js")).ok()).toBe(true);
});
