import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function expectNoCriticalOrSeriousViolations(page: Page, contextLabel: string) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    // Exclude third-party Leaflet tile/pane internals we do not author
    .exclude(".leaflet-pane")
    .analyze();

  const blocking = results.violations.filter(
    (v) => v.impact === "critical" || v.impact === "serious"
  );

  if (blocking.length > 0) {
    const summary = blocking
      .map(
        (v) =>
          `[${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes) -> ${v.nodes
            .slice(0, 2)
            .map((n) => n.html)
            .join(" | ")}`
      )
      .join("\n");
    expect(blocking, `Accessibility violations on ${contextLabel}:\n${summary}`).toEqual([]);
  }
}

test.describe("Automated WCAG 2.2 AA Accessibility Checks (axe-core)", () => {
  test("Home page (DE) has 0 critical/serious violations", async ({ page }) => {
    await page.goto("/");
    await page.waitForSelector("h1");
    await expectNoCriticalOrSeriousViolations(page, "Home (DE)");
  });

  test("Home page (AR RTL) has 0 critical/serious violations", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "العربية" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expectNoCriticalOrSeriousViolations(page, "Home (AR RTL)");
  });

  test("Route result on Home page has 0 critical/serious violations", async ({ page }) => {
    await page.goto("/");
    await page.waitForSelector("#route-from");
    await page.getByRole("button", { name: /Route berechnen/i }).first().click();
    await page.waitForTimeout(500);
    await expectNoCriticalOrSeriousViolations(page, "Route result (DE)");
  });

  test("Place detail page (/ort/porta-nigra) has 0 critical/serious violations", async ({
    page,
  }) => {
    await page.goto("/ort/porta-nigra");
    await page.waitForSelector("h1");
    await expectNoCriticalOrSeriousViolations(page, "Place detail (/ort/porta-nigra)");
  });

  test("KI-Sehhilfe (/sehhilfe Vision tab) has 0 critical/serious violations", async ({
    page,
  }) => {
    await page.goto("/sehhilfe");
    await page.waitForSelector("h1");
    await expectNoCriticalOrSeriousViolations(page, "KI-Sehhilfe (/sehhilfe)");
  });

  test("Live Captions (/sehhilfe Hearing tab) has 0 critical/serious violations", async ({
    page,
  }) => {
    await page.goto("/sehhilfe");
    await page.getByRole("tab", { name: /Live-Untertitel/i }).click();
    await expectNoCriticalOrSeriousViolations(page, "Live Captions (/sehhilfe)");
  });

  test("AAC Board (/sehhilfe Speech tab) has 0 critical/serious violations", async ({
    page,
  }) => {
    await page.goto("/sehhilfe");
    await page.getByRole("tab", { name: /Kommunikation/i }).click();
    await expectNoCriticalOrSeriousViolations(page, "AAC Board (/sehhilfe)");
  });

  test("Report form (/melden) has 0 critical/serious violations", async ({ page }) => {
    await page.goto("/melden");
    await page.waitForSelector("h1");
    await expectNoCriticalOrSeriousViolations(page, "Report form (/melden)");
  });

  test("Emergency Info (/notfall) has 0 critical/serious violations", async ({ page }) => {
    await page.goto("/notfall");
    await page.waitForSelector("h1");
    await expectNoCriticalOrSeriousViolations(page, "Emergency Info (/notfall)");
  });

  test("Accessibility Statement (/barrierefreiheit) has 0 critical/serious violations", async ({
    page,
  }) => {
    await page.goto("/barrierefreiheit");
    await page.waitForSelector("h1");
    await expectNoCriticalOrSeriousViolations(
      page,
      "Accessibility Statement (/barrierefreiheit)"
    );
  });
});
