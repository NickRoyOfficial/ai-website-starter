import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("local starter visits connected pages and exposes a useful 404", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Built around the frame." })).toBeVisible();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Services" }).click();
  await expect(page.getByRole("heading", { name: "Services", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Frame design" }).click();
  await expect(page.getByRole("heading", { name: "Frame design", exact: true })).toBeVisible();
  const missing = await request.get("/missing/");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("Page not found");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
  expect(await (await request.get("/sitemap.xml")).text()).toContain("<urlset");
  expect(await (await request.get("/llms.txt")).text()).toContain("# Northline Workshop");
  expect(await (await request.get("/rss.xml")).text()).toContain("<rss");
});

test("search and the preview contact form work under production headers", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/search/");
  await page.getByRole("searchbox").fill("joinery");
  await expect(page.getByRole("link", { name: "Joinery and raising" })).toBeVisible();
  await expect(page.getByRole("link", { name: "The ridge barn" })).toBeHidden();
  await page.goto("/contact/");
  await page.getByLabel("Name", { exact: true }).fill("Preview Visitor");
  await page.getByLabel("Email", { exact: true }).fill("visitor@example.com");
  await page.getByLabel("Project details").fill("I would like a quote for a timber frame.");
  await page.getByRole("button", { name: "Test submission" }).click();
  await expect(page.getByRole("status")).toContainText("No message was sent");
  expect(errors).toEqual([]);
});

test("style guide and its consent example consume the actual theme", async ({ page }) => {
  await page.goto("/style-guide/");
  await page.getByRole("button", { name: "Dark", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");
  await expect(page.locator('[data-guide-token="color-page"]')).not.toBeEmpty();
  await page.getByRole("button", { name: "Show consent banner" }).click();
  const banner = page.getByRole("region", { name: "Cookie choices" });
  await expect(banner).toBeVisible();
  const radius = await page.locator("[data-privacy-demo]").evaluate((panel) => getComputedStyle(panel).borderRadius);
  await expect(banner).toHaveCSS("border-radius", radius);
  await banner.getByRole("button", { name: "Reject optional" }).click();
  await expect(banner).toBeHidden();
});

test("optional script stays off before consent, after rejection, and after withdrawal", async ({ page }) => {
  let loads = 0;
  await page.route("https://analytics.example/metrics.js", async (route) => {
    loads += 1;
    await route.fulfill({ contentType: "text/javascript", body: "" });
  });
  await page.goto("http://127.0.0.1:4328/");
  const banner = page.getByRole("region", { name: "Cookie choices" });
  await expect(banner).toBeVisible();
  expect(loads).toBe(0);
  await banner.getByRole("button", { name: "Reject optional" }).click();
  await page.reload();
  await expect(banner).toBeHidden();
  expect(loads).toBe(0);
  await page.getByRole("button", { name: "Cookie preferences" }).click();
  await page.getByRole("checkbox", { name: "Analytics" }).check();
  await page.getByRole("button", { name: "Save choices" }).click();
  await expect.poll(() => loads).toBe(1);
  await page.getByRole("button", { name: "Cookie preferences" }).click();
  await page.getByRole("checkbox", { name: "Analytics" }).uncheck();
  await page.getByRole("button", { name: "Save choices" }).click();
  await expect(banner).toBeHidden();
  await expect(page.locator('script[src="https://analytics.example/metrics.js"]')).toHaveCount(0);
  expect(loads).toBe(1);
});

test("honors GPC for a marked integration", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
  await page.goto("http://127.0.0.1:4328/");
  await page.getByRole("button", { name: "Accept optional" }).click();
  await expect(page.locator('script[src="https://analytics.example/metrics.js"]')).toHaveCount(0);
});

test("all three profiles fit a narrow screen and pass representative axe checks", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 850 });
  for (const url of ["http://127.0.0.1:4326/", "/", "/contact/", "/style-guide/", "http://127.0.0.1:4330/", "http://127.0.0.1:4329/"]) {
    await page.goto(url);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target }) => target) }))).toEqual([]);
  }
  await expect(page.getByRole("heading", { name: "The places we make together." })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-brand", "editorial");
});


test("portfolio and editorial pages link to their own content", async ({ page, request }) => {
  await page.goto("http://127.0.0.1:4330/");
  await expect(page.getByRole("heading", { name: "Selected work" })).toBeVisible();
  await page.getByRole("link", { name: "Relay", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Relay", exact: true })).toBeVisible();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Contact" }).click();
  await expect(page.getByRole("heading", { name: "Project inquiries" })).toBeVisible();
  expect((await request.get("http://127.0.0.1:4330/rss.xml")).status()).toBe(404);

  await page.goto("http://127.0.0.1:4329/");
  await page.getByRole("link", { name: "The public stairs", exact: true }).click();
  await expect(page.getByRole("heading", { name: "The public stairs", exact: true })).toBeVisible();
});

test("editorial example exposes example articles in its RSS feed", async ({ request }) => {
  const editorial = await request.get("http://127.0.0.1:4329/rss.xml");
  expect(editorial.ok()).toBe(true);
  expect(await editorial.text()).toContain("<item><title>A library in winter</title>");
  const studio = await request.get("/rss.xml");
  expect(await studio.text()).not.toContain("<item>");
});
