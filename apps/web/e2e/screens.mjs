// Captures review screenshots across the main screens (not part of the test suite).
// usage: node e2e/screens.mjs <outDir>
import { chromium } from "@playwright/test";

const out = process.argv[2] ?? ".";
const base = "http://localhost:3100";
const browser = await chromium.launch({ channel: "chrome" });

// Scroll through the page so lazy images load, then wait for the network to settle.
async function settle(page) {
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } window.scrollTo(0, 0); });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(600);
}

async function shoot(width, height, name, path, mobile = false) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
  await page.goto(`${base}${path}`);
  await settle(page);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  await page.close();
}

await shoot(1440, 900, "home", "/");
await shoot(390, 844, "home-phone", "/", true);
await shoot(1440, 900, "host", "/host");
await shoot(1440, 900, "create", "/tournaments/new");

// A realistic tournament in progress, created through the UI.
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(`${base}/tournaments/new`);
await page.evaluate(() => localStorage.clear());
await page.getByLabel("Tournament name").fill("Friday Night Valorant Cup");
await page.getByLabel("Sport or game").fill("Valorant");
await page.getByText("Double elimination", { exact: true }).click();
await page.getByLabel("Teams or players, one per line").fill(["Night Owls", "Raptors", "Iron Lotus", "Pixel Kings", "Storm Unit", "Neon Tide", "Crimson Fox", "Blue Comet"].join("\n"));
await page.getByRole("button", { name: "Create tournament" }).click();
await page.getByRole("tab", { name: "Matches" }).click();
for (let i = 0; i < 6; i++) {
  await page.getByRole("button", { name: /^Report / }).first().click();
  const d = page.getByRole("dialog");
  await d.getByRole("textbox").nth(0).fill(i % 3 === 0 ? "1" : "2");
  await d.getByRole("textbox").nth(1).fill(i % 3 === 0 ? "2" : "1");
  await d.getByRole("button", { name: "Save result" }).click();
}
await page.getByRole("tab", { name: "Overview" }).click();
await settle(page);
await page.screenshot({ path: `${out}/tournament.png`, fullPage: true });
await page.getByRole("tab", { name: "Bracket" }).click();
await page.waitForTimeout(2200);
await page.screenshot({ path: `${out}/bracket.png`, fullPage: true });
const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await phone.goto(page.url());
await settle(phone);
await phone.screenshot({ path: `${out}/tournament-phone.png`, fullPage: true });
await page.goto(`${base}/tournaments`);
await settle(page);
await page.screenshot({ path: `${out}/list.png`, fullPage: true });
await browser.close();
