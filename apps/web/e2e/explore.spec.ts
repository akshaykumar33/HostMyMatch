import { expect, test, type Page } from "@playwright/test";

const cards = (page: Page) => page.getByRole("main").getByRole("listitem");
const box = (page: Page) => page.getByRole("searchbox", { name: "Search" });

test("a player search finds their event, accents or not, and the link keeps it", async ({ page }) => {
  await page.goto("/explore");
  await expect(cards(page)).toHaveCount(7);
  await box(page).fill("marin");
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page)).toContainText("Paris 2024, women's singles");
  await expect(page.getByRole("status")).toHaveText("1 of 7 tournaments match");
  await expect(page).toHaveURL(/\/explore\?q=marin$/);
  await page.reload();
  await expect(box(page)).toHaveValue("marin");
  await expect(cards(page)).toHaveCount(1);
  await cards(page).getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1, name: "Women's singles" })).toBeVisible();
  await page.goBack();
  await expect(box(page)).toHaveValue("marin");
  await expect(cards(page)).toHaveCount(1);
});

test("filters combine, sorting works, and nothing found offers a way back", async ({ page }) => {
  await page.goto("/explore");
  await page.getByLabel("Sport").selectOption("football");
  await expect(cards(page)).toHaveCount(2);
  await page.getByLabel("Format").selectOption("roundRobin");
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page)).toContainText("Group C");
  await page.getByLabel("Status").selectOption("upcoming");
  await expect(page.getByText("Nothing matches that")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(cards(page)).toHaveCount(7);
  await expect(box(page)).toBeFocused();
  await expect(cards(page).first()).toContainText("Paris 2024");
  await page.getByLabel("Sort by").selectOption("oldest");
  await expect(cards(page).first()).toContainText("World Cup 2022, Group C");
});

test("an unknown filter in a link is ignored, and the menu link clears a search", async ({ page }) => {
  await page.goto("/explore?sport=quidditch&q=zzz");
  await expect(page.getByLabel("Sport")).toHaveValue("");
  await expect(page.getByText("Nothing matches that")).toBeVisible();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Explore" }).click();
  await expect(box(page)).toHaveValue("");
  await expect(cards(page)).toHaveCount(7);
});

test("your own and example tournaments join the list, marked", async ({ page }) => {
  await page.goto("/explore");
  await page.getByRole("button", { name: "Load examples" }).click();
  await expect(cards(page)).toHaveCount(32);
  await expect(cards(page).filter({ hasText: "Example" })).toHaveCount(25);
  await expect(cards(page).filter({ hasText: "Real results" })).toHaveCount(7);
  await page.getByLabel("Status").selectOption("live");
  await expect(cards(page).filter({ hasText: "In progress" }).first()).toBeVisible();
  await expect(cards(page).filter({ hasText: "Finished" })).toHaveCount(0);
});

test("a search typed before the page's code has loaded is kept", async ({ page }) => {
  await page.route("**/*.js", async (route) => { await new Promise((r) => setTimeout(r, 2000)); await route.continue(); });
  await page.goto("/explore", { waitUntil: "commit" });
  await box(page).fill("axelsen");
  await expect(cards(page)).toHaveCount(1, { timeout: 15_000 });
  await expect(box(page)).toHaveValue("axelsen");
  await expect(cards(page)).toContainText("Viktor Axelsen");
});

test("filters picked while the page is still waking up all count", async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 8 });
  await page.goto("/explore", { waitUntil: "commit" });
  await page.getByLabel("Sport").selectOption("football");
  await page.getByLabel("Format").selectOption("roundRobin");
  await page.getByLabel("Sort by").selectOption("name");
  await expect(cards(page)).toHaveCount(1, { timeout: 15_000 });
  await expect(cards(page)).toContainText("Group C");
  await expect(page).toHaveURL(/\/explore\?sport=football&format=roundRobin&sort=name$/);
  await expect(page.getByLabel("Sort by")).toHaveValue("name");
});

test("only the menu starts a page fade, because taps are ignored while one is prepared", async ({ page }) => {
  await page.addInitScript(() => {
    const start = document.startViewTransition;
    document.startViewTransition = function (...args: Parameters<typeof start>) { document.documentElement.dataset.fades = String(Number(document.documentElement.dataset.fades ?? 0) + 1); return start.apply(this, args); };
  });
  const fades = () => page.evaluate(() => Number(document.documentElement.dataset.fades ?? 0));
  await page.goto("/explore");
  await box(page).fill("axelsen");
  await expect(page).toHaveURL(/q=axelsen$/);
  await page.getByLabel("Sport").selectOption("badminton");
  await expect(page).toHaveURL(/q=axelsen&sport=badminton$/);
  await expect(cards(page)).toHaveCount(1);
  expect(await fades()).toBe(0);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Host" }).click();
  await expect(page).toHaveURL(/\/host$/);
  await expect.poll(fades).toBeGreaterThan(0);
});

test("Paris 2024: five events, a retirement shown as one, and every game score", async ({ page }) => {
  await page.goto("/c/paris-2024-badminton");
  await expect(page.getByRole("link", { name: / bracket$/ })).toHaveCount(5);
  await page.getByRole("link", { name: "Women's singles bracket" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Women's singles" })).toBeVisible();
  await expect(page.getByText("Bronze went to Gregoria Mariska Tunjung by walkover")).toBeVisible();
  await page.getByRole("link", { name: /Carolina Marín 1, He Bingjiao 0, Carolina Marín retired\. Winner He Bingjiao/ }).click();
  await expect(page.getByText("went through because Carolina Marín retired during game 2")).toBeVisible();
  await expect(page.getByRole("row", { name: /Carolina Marín/ }).getByRole("cell")).toHaveText(["21", "10"]);
});

test("the champion's name stays inside its card", async ({ page }) => {
  for (const path of ["paris-2024-badminton/mens-singles", "paris-2024-badminton/womens-singles", "paris-2024-badminton/mens-doubles", "paris-2024-badminton/womens-doubles", "paris-2024-badminton/mixed-doubles", "world-cup-2022"]) {
    await page.goto(`/c/${path}`);
    const spare = await page.locator("[data-champion]").evaluate((card) => {
      const range = document.createRange();
      range.selectNodeContents(card);
      return card.getBoundingClientRect().right - Math.max(...[...range.getClientRects()].map((r) => r.right));
    });
    expect(spare, path).toBeGreaterThanOrEqual(8);
  }
});

test("explore and Paris pages fit a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ["/explore", "/c/paris-2024-badminton", "/c/paris-2024-badminton/mixed-doubles", "/c/paris-2024-badminton/mixed-doubles/m/R2M2"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(320);
  }
});
