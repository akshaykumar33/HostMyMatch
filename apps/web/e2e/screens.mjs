// Captures review screenshots of a realistic session (not part of the test suite).
// usage: node e2e/screens.mjs <outDir>
import { chromium } from "@playwright/test";

const out = process.argv[2] ?? ".";
const base = "http://localhost:3100";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });

await page.goto(`${base}/tournaments/new`);
await page.evaluate(() => localStorage.clear());
await page.screenshot({ path: `${out}/create.png`, fullPage: true });

await page.getByLabel("Tournament name").fill("Friday Night Valorant Cup");
await page.getByLabel("Sport or game").fill("Valorant");
await page.getByText("Double elimination", { exact: true }).click();
await page.getByLabel("Match length").selectOption("3");
const teams = ["Night Owls", "Raptors", "Iron Lotus", "Pixel Kings", "Storm Unit", "Neon Tide", "Crimson Fox", "Blue Comet"];
await page.getByLabel("Teams or players, one per line").fill(teams.join("\n"));
await page.getByRole("button", { name: "Create tournament" }).click();

await page.getByRole("tab", { name: "Matches" }).click();
for (let i = 0; i < 7; i++) {
  await page.getByRole("button", { name: /^Report / }).first().click();
  const d = page.getByRole("dialog");
  await d.getByRole("textbox").nth(0).fill(i % 3 === 0 ? "1" : "2");
  await d.getByRole("textbox").nth(1).fill(i % 3 === 0 ? "2" : "1");
  await d.getByRole("button", { name: "Save result" }).click();
}
await page.getByRole("tab", { name: "Overview" }).click();
await page.screenshot({ path: `${out}/overview.png`, fullPage: true });
await page.getByRole("tab", { name: "Bracket" }).click();
await page.waitForTimeout(2500);
await page.screenshot({ path: `${out}/bracket.png`, fullPage: true });
await page.getByRole("tab", { name: "Matches" }).click();
await page.getByRole("button", { name: /^Report / }).first().click();
await page.screenshot({ path: `${out}/dialog.png` });

await page.goto(`${base}/tournaments`);
await page.screenshot({ path: `${out}/list.png` });

const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await phone.goto(`${base}/tournaments`);
await phone.screenshot({ path: `${out}/phone.png`, fullPage: true });
await browser.close();
