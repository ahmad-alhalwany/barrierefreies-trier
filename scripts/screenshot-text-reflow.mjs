/**
 * Playwright screenshots: high contrast + text scale at 100/150/200%, DE + AR.
 * Also captures 320px width at 200%.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "scripts", "reflow-screenshots");
const BASE = process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000";

const SCALES = [
  { key: "100", clicks: 0 },
  { key: "150", clicks: 2 }, // normal -> large -> xlarge
  { key: "200", clicks: 3 }, // -> xxlarge
];

async function setLocale(page, code) {
  if (code === "de") return;
  const label =
    code === "ar" ? "العربية" : code === "en" ? "EN" : "УКР";
  // Language may be in a11y panel when compact
  const direct = page.getByRole("button", { name: label });
  if (await direct.isVisible().catch(() => false)) {
    await direct.click();
    return;
  }
  const a11y = page.getByRole("button", {
    name: /Ansicht|Display|إعدادات|Вигляд/i,
  });
  if (!(await page.getByRole("button", { name: label }).isVisible().catch(() => false))) {
    await a11y.click();
  }
  await page.getByRole("button", { name: label }).click();
}

async function enableHighContrastAndScale(page, clicks) {
  const a11y = page.getByRole("button", {
    name: /Ansicht|Display|إعدادات|Вигляд/i,
  });
  await a11y.click({ force: true });
  await page.waitForTimeout(200);
  const hc = page.getByRole("button", {
    name: /Hoher Kontrast|High Contrast|تباين|Високий/i,
  });
  if ((await hc.getAttribute("aria-pressed")) !== "true") {
    await hc.click();
  }
  const textBtn = page.getByRole("button", {
    name: /Textgröße|Text Size|حجم الخط|Розмір/i,
  });
  for (let i = 0; i < clicks; i++) {
    await textBtn.click();
    await page.waitForTimeout(120);
  }
  // Close panel
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
}

async function shot(page, name, { scrollToList = false } = {}) {
  if (scrollToList) {
    await page.locator("#places-list").scrollIntoViewIfNeeded().catch(() => {});
    await page.waitForTimeout(250);
  }
  const file = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: file, fullPage: false });
  console.log("WROTE", file);
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();

  for (const locale of ["de", "ar"]) {
    for (const scale of SCALES) {
      await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
      await page.waitForSelector("h1");
      await page.evaluate(() => {
        try {
          localStorage.clear();
        } catch {}
      });
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.waitForSelector("h1");
      await setLocale(page, locale);
      await enableHighContrastAndScale(page, scale.clicks);
      await page.waitForTimeout(600);
      await shot(page, `home-${locale}-${scale.key}`, { scrollToList: true });
    }
  }

  // 320px + 200% DE via localStorage (avoids narrow-header button name issues)
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem("bt_high_contrast_v1", "true");
    localStorage.setItem("bt_text_scale_v1", "xxlarge");
    localStorage.setItem("bt_locale_v1", "de");
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("h1");
  await page.waitForTimeout(800);
  await shot(page, "home-de-200-w320", { scrollToList: true });
  await shot(page, "home-de-200-w320-top");

  await browser.close();
  console.log("DONE", OUT);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
