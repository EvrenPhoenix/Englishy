// Browser smoke test of the built frontend (frontend/dist; run `npm run build` first). It serves the build with
// `vite preview` and opens every page on a 320 px phone, a 390 px phone and a desktop, and once more in Arabic (right
// to left) with dark mode and extra large text. Each page must open without errors, have a main heading, fit the
// screen sideways, and have no button or other control smaller than 24 x 24 px (WCAG 2.2 target size, AA). The AI is
// reported as unavailable, so nothing leaves the page.
// Usage: npm --prefix frontend run test:smoke   (CHROMIUM_PATH picks the browser; CI uses the runner's Chrome)
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { preview } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
assert.ok(existsSync(new URL("../dist/index.html", import.meta.url)), "No build: run `npm run build` first.");

const routes = [
  "/",
  "/start",
  "/placement",
  "/guides/learn-english-for-beginners",
  "/home",
  "/learn",
  "/learn/pa1-alphabet",
  "/learn/pa1-u1/story",
  "/learn/pa1-u1/checkpoint",
  "/practise",
  "/vocabulary",
  "/grammar",
  "/grammar/present-simple",
  "/reallife",
  "/tutor",
  "/conversation",
  "/conversation/ordering-food",
  "/writing",
  "/progress",
  "/progress/certificate/pre-a1",
  "/settings",
  "/help",
  "/ownkey",
  "/no-such-page",
];
const phone = { isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
const profiles = [
  { name: "phone 390", viewport: { width: 390, height: 844 }, ...phone },
  { name: "phone 320", viewport: { width: 320, height: 640 }, ...phone },
  { name: "desktop", viewport: { width: 1280, height: 800 } },
  { name: "phone 390, Arabic, dark, extra large text", viewport: { width: 390, height: 844 }, ...phone, arabic: true },
];

/** What is wrong with the page as it is now: sideways overflow and controls that are too small. */
function layoutProblems() {
  const problems = [];
  const width = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > width + 1) {
    const wide = [...document.querySelectorAll("body *")]
      .filter((el) => el.checkVisibility() && el.getBoundingClientRect().right > width + 1)
      .slice(-3)
      .map((el) => `<${el.tagName.toLowerCase()} class="${el.className}">`);
    problems.push(`wider than the screen (${document.documentElement.scrollWidth} > ${width} px): ${wide.join(", ")}`);
  }
  const controls = document.querySelectorAll(
    'button, select, input:not([type="hidden"]), textarea, [role="radio"], [role="tab"], [role="switch"], [role="checkbox"]',
  );
  for (const el of controls) {
    if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    if (el.closest(".sr-only")) continue;
    const box = el.getBoundingClientRect();
    // Visually hidden controls (sr-only, 1 px) and controls drawn inside a bigger label are not targets themselves.
    if (box.width <= 1 || box.height <= 1 || el.closest("label")?.getBoundingClientRect().height >= 24) continue;
    if (box.width < 24 || box.height < 24) {
      const name = el.getAttribute("aria-label") || el.textContent.trim().slice(0, 40) || el.outerHTML.slice(0, 60);
      problems.push(`target smaller than 24 px (${Math.round(box.width)} x ${Math.round(box.height)}): ${name}`);
    }
  }
  return problems;
}

async function run(browser, base, profile) {
  const failures = [];
  const context = await browser.newContext({ ...profile, locale: "en-US", timezoneId: "UTC" });
  await context.route("**/api/**", (route) =>
    route.request().url().endsWith("/api/ai/status")
      ? route.fulfill({ json: { enabled: false, configured: false, available: false } })
      : route.fulfill({ status: 503, json: { error: "unavailable" } }),
  );
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !/Failed to load resource/.test(message.text())) errors.push(message.text());
  });

  // A new learner: onboarding first, as a visitor would.
  await page.goto(base + "/start");
  await page.getByRole("button", { name: "Skip setup and start learning" }).click();
  await page.waitForURL((url) => url.pathname !== "/start");
  if (profile.arabic) {
    await page.goto(base + "/settings");
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.getByRole("radio", { name: "Extra large" }).click();
    await page.getByLabel("My language").selectOption("ar");
    await page.waitForSelector('html[dir="rtl"][data-theme="dark"]');
  }

  for (const route of routes) {
    errors.length = 0;
    const where = `${profile.name} ${route}`;
    try {
      await page.goto(base + route, { waitUntil: "networkidle" });
      await page.locator("h1").first().waitFor({ state: "attached", timeout: 5000 });
      if (profile.arabic) assert.equal(await page.getAttribute("html", "dir"), "rtl", "the page is right to left");
      for (const problem of await page.evaluate(layoutProblems)) failures.push(`${where}: ${problem}`);
      for (const error of errors) failures.push(`${where}: ${error}`);
    } catch (error) {
      failures.push(`${where}: ${error.message.split("\n")[0]}`);
    }
  }
  await context.close();
  return failures;
}

const server = await preview({ root, logLevel: "warn", preview: { host: "127.0.0.1", port: 4180 } });
const base = server.resolvedUrls.local[0].replace(/\/$/, "");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
let failures = [];
try {
  for (const profile of profiles) {
    const found = await run(browser, base, profile);
    console.log(`${found.length ? "FAIL" : "PASS"} ${profile.name}: ${routes.length} pages`);
    failures = failures.concat(found);
  }
} finally {
  await browser.close();
  await server.close();
}
for (const failure of failures) console.log("  " + failure);
process.exitCode = failures.length ? 1 : 0;
