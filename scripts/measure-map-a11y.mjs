import { chromium } from "playwright";

const base = process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000";

const browser = await chromium.launch();
const page = await browser.newPage();

await page.goto(base + "/", { waitUntil: "domcontentloaded" });
await page.waitForSelector("h1");
await page.waitForSelector(".leaflet-container");
await page.waitForTimeout(3000);

let tabs = 0;
let reached = false;
let lastFocus = "";
for (let i = 0; i < 200; i++) {
  await page.keyboard.press("Tab");
  tabs++;
  const focused = await page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return { inFooter: false, desc: "" };
    const footer = document.querySelector("footer");
    return {
      inFooter: footer ? footer.contains(el) : false,
      desc: (
        el.tagName +
        "#" +
        (el.id || "") +
        " " +
        (el.getAttribute("aria-label") || el.innerText || "")
      ).slice(0, 120),
    };
  });
  lastFocus = focused.desc;
  if (focused.inFooter) {
    reached = true;
    break;
  }
}
console.log("TAB_COUNT_TO_FOOTER", tabs);
console.log("FOOTER_REACHED", reached);
console.log("LAST_FOCUS", lastFocus);

const markerTabs = await page.evaluate(() => {
  const icons = Array.from(document.querySelectorAll(".leaflet-marker-icon"));
  return {
    markerIcons: icons.length,
    tabindex0: icons.filter((el) => el.tabIndex === 0).length,
    tabindexNeg: icons.filter((el) => el.tabIndex < 0).length,
    cluster: document.querySelectorAll(".bt-osm-cluster-marker").length,
    canvases: document.querySelectorAll("canvas").length,
  };
});
console.log("MARKER_FOCUS", JSON.stringify(markerTabs));

await page.waitForTimeout(2000);
const sw = await page.evaluate(async () => {
  if (!("serviceWorker" in navigator)) return { supported: false };
  await new Promise((r) => setTimeout(r, 500));
  const regs = await navigator.serviceWorker.getRegistrations();
  return {
    supported: true,
    controller: !!navigator.serviceWorker.controller,
    registrations: regs.map((r) => ({
      scope: r.scope,
      active: !!r.active,
      waiting: !!r.waiting,
      installing: !!r.installing,
      scriptURL:
        r.active?.scriptURL ||
        r.installing?.scriptURL ||
        r.waiting?.scriptURL ||
        "",
    })),
  };
});
console.log("SW", JSON.stringify(sw));

const mapBox = await page.locator(".leaflet-container").boundingBox();
if (mapBox) {
  const samples = [];
  for (let i = 0; i < 3; i++) {
    const t0 = Date.now();
    await page.mouse.move(mapBox.x + mapBox.width / 2, mapBox.y + mapBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(
      mapBox.x + mapBox.width / 2 + 60,
      mapBox.y + mapBox.height / 2 + (i % 2 ? 20 : -20),
      { steps: 6 }
    );
    await page.mouse.up();
    samples.push(Date.now() - t0);
    await page.waitForTimeout(50);
  }
  console.log("MAP_PAN_MS_SAMPLES", samples.join(","));
}

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base + "/", { waitUntil: "domcontentloaded" });
await page.waitForSelector(".leaflet-container");
await page.waitForTimeout(2500);
const mobile = await page.evaluate(() => ({
  markerIcons: document.querySelectorAll(".leaflet-marker-icon").length,
  clusters: document.querySelectorAll(".bt-osm-cluster-marker").length,
  mapVisible: !!document.querySelector(".leaflet-container"),
  skipLink: !!Array.from(document.querySelectorAll("a")).find((a) =>
    /überspringen|Skip map|تخط/i.test(a.textContent || "")
  ),
}));
console.log("MOBILE_MAP", JSON.stringify(mobile));

await page.goto(base + "/ueber", { waitUntil: "domcontentloaded" });
const about = await page.locator("main").innerText();
console.log(
  "UEBER_OK",
  /privates, ehrenamtliches Demo-Projekt|kein offizieller Dienst/.test(about)
);
console.log("UEBER_OLD", about.includes("für alle Bürgerinnen"));

await browser.close();
