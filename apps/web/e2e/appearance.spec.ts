import { expect, test } from "@playwright/test";

test("a chosen mode and theme apply at once and survive a reload", async ({ page }) => {
  await page.goto("/host");
  const html = page.locator("html");
  await page.getByRole("button", { name: "Appearance" }).click();
  await page.getByText("Light", { exact: true }).click();
  await page.getByText("Mat", { exact: true }).click();
  await expect(html).toHaveAttribute("data-mode", "light");
  await expect(html).toHaveAttribute("data-theme", "mat");
  await page.reload();
  await expect(html).toHaveAttribute("data-mode", "light");
  await expect(html).toHaveAttribute("data-theme", "mat");
});

test("every page wears the same theme, whatever its sport", async ({ page }) => {
  const field = () => page.evaluate(() => [document.documentElement.dataset.theme, getComputedStyle(document.documentElement).getPropertyValue("--accent").trim(), document.querySelectorAll("main [data-theme]").length].join(" "));
  await page.goto("/");
  const home = await field();
  expect(home).toMatch(/^violet #\w{6} 0$/);
  await page.getByRole("group", { name: "See it for your sport" }).getByText("Karate").click();
  await expect(page.getByText("Kumite, final")).toBeVisible();
  expect(await field()).toBe(home);
  for (const path of ["/sports/judo", "/sports/football", "/tournaments", "/tournaments/new?sport=chess", "/venues", "/host", "/account", "/explore", "/c/paris-2024-badminton/mens-singles", "/c/world-cup-2022", "/c/world-cup-2022/group-c", "/c/world-cup-2022/m/R4M1"]) {
    await page.goto(path);
    await expect(page.getByRole("heading").first()).toBeVisible();
    expect(await field(), path).toBe(home);
  }
});

test("a sport picked before the page's code has loaded still counts", async ({ page }) => {
  await page.route("**/*.js", async (route) => { await new Promise((r) => setTimeout(r, 1500)); await route.continue(); });
  await page.goto("/", { waitUntil: "commit" });
  await page.getByRole("group", { name: "See it for your sport" }).getByText("Karate").click();
  await expect(page.getByText("Kumite, final")).toBeVisible({ timeout: 15_000 });
});

test("a form filled in before the page's code has loaded keeps what was typed", async ({ page }) => {
  await page.route("**/*.js", async (route) => { await new Promise((r) => setTimeout(r, 2000)); await route.continue(); });
  await page.goto("/tournaments/new", { waitUntil: "commit" });
  await page.getByLabel("Tournament name").fill("Early cup");
  await page.getByText("Double elimination", { exact: true }).click();
  await page.getByLabel("Teams or players, one per line").fill("Aiko\nBram\nChen");
  await page.getByRole("button", { name: "Create tournament" }).click({ timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Early cup" })).toBeVisible();
  await expect(page.getByText("Any sport or game, Double elimination, 3 entrants")).toBeVisible();
});

test("a match length picked before the page's code has loaded is kept with the sport", async ({ page }) => {
  await page.route("**/*.js", async (route) => { await new Promise((r) => setTimeout(r, 2000)); await route.continue(); });
  await page.goto("/tournaments/new", { waitUntil: "commit" });
  await page.getByRole("group", { name: "Sport" }).getByText("Table tennis", { exact: true }).click();
  await page.getByLabel("Match length").selectOption("3");
  await expect(page.getByRole("button", { name: "Create tournament" })).toBeEnabled({ timeout: 15_000 });
  await expect(page.getByRole("radio", { name: "Table tennis", exact: true })).toBeChecked();
  await expect(page.getByLabel("Match length")).toHaveValue("3");
});

test("a sport page leads to a tournament of that sport", async ({ page }) => {
  await page.goto("/sports/judo");
  await expect(page.getByRole("heading", { level: 1, name: "Judo" })).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "Create a tournament" }).click();
  await expect(page.getByRole("radio", { name: "Judo", exact: true })).toBeChecked();
  await page.goto("/sports/quidditch");
  await expect(page.getByText("This page could not be found.")).toBeVisible();
});

test("scores can be tapped up, and the next round of the bracket is one tap away on a phone", async ({ page, isMobile }) => {
  await page.goto("/tournaments/new?sport=karate");
  await expect(page.getByRole("radio", { name: "Karate", exact: true })).toBeChecked();
  await page.getByText("Single elimination", { exact: true }).click();
  await page.getByLabel("Tournament name").fill("Kumite open");
  await page.getByLabel("Teams or players, one per line").fill("Aiko\nBram\nChen\nDara");
  await page.getByRole("button", { name: "Create tournament" }).click();
  await page.getByRole("button", { name: /^Report / }).first().click();
  const d = page.getByRole("dialog");
  await expect(d.getByText("Red", { exact: true })).toBeVisible();
  const add = d.getByRole("button", { name: /^Add one to / });
  await add.nth(0).click();
  await add.nth(0).click();
  await expect(d.getByRole("textbox").nth(0)).toHaveValue("2");
  await add.nth(1).click();
  await d.getByRole("button", { name: "Save result" }).click();
  await expect(d).toBeHidden();
  await page.getByRole("tab", { name: "Bracket" }).click();
  if (!isMobile) return;
  const final = page.getByRole("group", { name: "Rounds" }).getByRole("button", { name: "Final", exact: true });
  await final.click();
  await expect(final).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("region", { name: "Final", exact: true })).toBeInViewport();
});

test("photo panels stay dark in light mode, so their white text stays readable", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "light");
  const grounds = await page.locator('article[data-mode="dark"]').evaluateAll((els) => els.map((el) => getComputedStyle(el).getPropertyValue("--ground").trim()));
  expect(grounds).toEqual(["#14132b", "#14132b"]);
});

test.describe("reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("nothing keeps moving", async ({ page }) => {
    await page.goto("/");
    await expect.poll(() => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length)).toBe(0);
  });
});

test("controls stay real controls: dropdown, switch and number steps", async ({ page }) => {
  await page.goto("/tournaments/new");
  const sport = page.getByRole("group", { name: "Sport" });
  await sport.getByText("Badminton", { exact: true }).click();
  await page.getByText("Groups then knockout", { exact: true }).click();
  await page.getByRole("combobox", { name: "Groups" }).selectOption("4");
  await expect(page.getByRole("combobox", { name: "Groups" })).toHaveValue("4");
  await page.getByText("Double elimination", { exact: true }).click();
  const reset = page.getByRole("switch", { name: /Grand final reset/ });
  const before = await reset.isChecked();
  await reset.press("Space");
  expect(await reset.isChecked()).toBe(!before);
  await page.getByText("Swiss", { exact: true }).click();
  const rounds = page.getByLabel("Rounds", { exact: true });
  const n = Number(await rounds.inputValue());
  await page.getByRole("button", { name: "More rounds" }).click();
  await expect(rounds).toHaveValue(String(n + 1));
});
