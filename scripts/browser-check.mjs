import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";

const baseURL = process.env.PREVIEW_URL || "http://127.0.0.1:4321";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--disable-background-networking"],
});
const context = await browser.newContext({ baseURL, viewport: { width: 1440, height: 1000 } });
const errors = [];
const page = await context.newPage();
page.on("pageerror", (e) => errors.push(e.message));
const external = [];
page.on("request", (r) => {
  if (new URL(r.url()).origin !== new URL(baseURL).origin) external.push(r.url());
});
try {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator(".discipline").count(), 8);
  await page.locator(".trace-toggle").click();
  assert.equal(await page.locator(".trace-toggle").getAttribute("aria-pressed"), "false");
  await page.locator(".trace-toggle").click();
  await page.screenshot({ path: path.join(os.tmpdir(), "sportnovation-desktop.png") });
  await page.getByText("Disciplines", { exact: true }).click();
  await page.getByRole("link", { name: "Functional Testing", exact: true }).first().click();
  await page.getByRole("link", { name: "Mobility Testing", exact: true }).click();
  await page.getByRole("link", { name: /Knee-to-Wall Test/ }).click();
  assert.equal((await page.locator("h1").textContent()).trim(), "Knee-to-Wall Test");
  await page.keyboard.press("/");
  await page.waitForURL("**/search/");
  await page.locator("#search-input").fill("knee to wall");
  assert.ok(await page.locator('[data-result="knee-to-wall-test"]').isVisible());
  await page.locator("#search-input").fill("xyz-no-matches");
  assert.ok(await page.locator("#empty-results").isVisible());
  await page.locator("#clear-search").click();
  await page.locator("#hub-filter").selectOption("tools");
  assert.equal(await page.locator("[data-result]:visible").count(), 2);
  for (const [slug, pairs] of Object.entries({
    "asymmetry-calculator": [
      ["40", "36", "10% difference. The left measurement is larger."],
      ["0", "0", "At least one side must be greater than zero."],
      ["20", "20", "0% difference. Both measurements are equal."],
    ],
    "normalized-reach-calculator": [
      ["72", "90", "80% of stance-limb length."],
      ["100", "80", "125% of stance-limb length."],
      ["10", "0", "Stance-limb length must be greater than zero."],
    ],
  })) {
    await page.goto(`/tools/${slug}/`);
    for (const [first, second, expected] of pairs) {
      await page.locator('[name="first"]').fill(first);
      await page.locator('[name="second"]').fill(second);
      await page.getByRole("button", { name: "Calculate", exact: true }).click();
      assert.equal(await page.locator("output").textContent(), expected);
    }
  }
  await page.goto("/tools/asymmetry-calculator/");
  const tracked = await page.locator("[data-athorix]").evaluate((link) => {
    let detail;
    document.addEventListener(
      "sportnovation:referral",
      (e) => {
        detail = e.detail;
      },
      { once: true },
    );
    link.addEventListener("click", (e) => e.preventDefault(), { once: true });
    if (!(link instanceof HTMLAnchorElement)) throw Error("Expected a referral link");
    link.click();
    return { detail, href: link.href };
  });
  assert.equal(tracked.detail.discipline, "tools");
  assert.ok(tracked.href.startsWith("https://athorix.ai/?utm_source=sportnovation"));
  const xml = await context.request.get("/sitemap.xml");
  const paths = [
    ...(await xml.text()).matchAll(/<loc>https:\/\/sportnovation.com([^<]+)<\/loc>/g),
  ].map((m) => m[1]);
  const all = await Promise.all(paths.map((p) => context.request.get(p)));
  assert.ok(all.length > 40 && all.every((r) => r.status() === 200));
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    for (const p of [
      "/",
      "/library/",
      "/testing/knee-to-wall-test/",
      "/tools/asymmetry-calculator/",
    ]) {
      await page.goto(p);
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `Overflow ${p} @ ${width}`,
      );
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.screenshot({ path: path.join(os.tmpdir(), "sportnovation-mobile.png") });
  await page.locator(".mobile-nav summary").click();
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "Research Methods" })
    .click();
  assert.equal(new URL(page.url()).pathname, "/research/");
  const missing = await page.goto("/missing-page-for-qa/");
  assert.equal(missing.status(), 404);
  for (const p of ["/testing", "/testing/index.html"]) {
    const res = await context.request.get(p, { maxRedirects: 0 });
    assert.equal(res.status(), 301);
    assert.equal(res.headers().location, "/testing/");
  }
  const plain = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const staticPage = await plain.newPage();
  await staticPage.goto("/tools/asymmetry-calculator/");
  assert.ok(
    await staticPage.getByRole("heading", { name: "Formula and worked example" }).isVisible(),
  );
  assert.equal(await staticPage.locator(".calculator").isVisible(), false);
  await staticPage.goto("/library/");
  assert.ok((await staticPage.locator(".entry-row:visible").count()) > 25);
  await plain.close();
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log(
    `Passed browser scenarios, 5 viewport widths, both calculators, referral event and ${paths.length} sitemap HTTP responses.`,
  );
} finally {
  await browser.close();
}
