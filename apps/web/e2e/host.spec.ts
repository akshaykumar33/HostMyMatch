import { expect, test, type Page } from "@playwright/test";

const tree = async (page: Page) => {
  if (test.info().project.name === "phone") await page.getByText("Browse clubs and tournaments").click();
  return page.getByRole("navigation", { name: "Host folders" }).filter({ visible: true });
};

test("a visitor sees the example clubs, labelled, and cannot change them", async ({ page }) => {
  await page.goto("/host");
  await expect(page.getByText("Four invented clubs with played-out results")).toBeVisible();
  await expect(page.getByText(/^of \d+ matches played$/)).toBeVisible();
  await (await tree(page)).getByRole("link", { name: /^Featherlight Open, women's singles/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Featherlight Open, women's singles" })).toBeVisible();
  await expect(page.getByText("Example", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /^Report |Enter the result/ })).toHaveCount(0);
  await page.getByRole("tab", { name: "Bracket" }).click();
  await expect(page.getByRole("button", { name: /versus|Winner/ })).toHaveCount(0);
});

test("the folders open, filter and mark the page you are on", async ({ page }) => {
  await page.goto("/host/lotus");
  await expect(page.getByRole("heading", { level: 1, name: "Lotus Martial Arts" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "People" })).toBeVisible();
  const nav = await tree(page);
  await expect(nav.getByRole("link", { name: "Dashboard and people" }).filter({ visible: true }).last()).toHaveAttribute("aria-current", "page");
  await nav.getByRole("searchbox", { name: "Find a tournament" }).fill("chess");
  await expect(nav.getByText("Night Shift Games")).toBeVisible();
  await expect(nav.getByText("Lotus Martial Arts")).toHaveCount(0);
  await nav.getByRole("searchbox", { name: "Find a tournament" }).fill("zzz");
  await expect(nav.getByRole("status")).toContainText("No tournament matches");
});

test("an unknown club or tournament is a plain not-found page", async ({ page }) => {
  await page.goto("/host/nowhere");
  await expect(page.getByText("This page could not be found")).toBeVisible();
  await page.goto("/host/lotus/chess-open");
  await expect(page.getByText("This page could not be found")).toBeVisible();
});

for (const path of ["/", "/host", "/host/riverside", "/host/night-shift/chess-open", "/tournaments", "/sports/boxing", "/venues"]) {
  test(`fits every width: ${path}`, async ({ page }) => {
    for (const width of [320, 768, 1024, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} at ${width}`).toBeLessThanOrEqual(0);
    }
  });
}

test("a result can be cleared so an earlier one can be put right", async ({ page }) => {
  await page.goto("/tournaments/new?sport=football");
  await page.getByLabel("Tournament name").fill("Undo Cup");
  await page.getByLabel("Teams or players, one per line").fill("Ants\nBees\nCats\nDogs");
  await page.getByRole("button", { name: "Create tournament" }).click();
  await page.getByRole("tab", { name: /Bracket|Standings/ }).waitFor();
  const report = async (h: string, a: string) => {
    await page.getByRole("button", { name: /^Report / }).first().click();
    const d = page.getByRole("dialog");
    await d.getByRole("textbox").nth(0).fill(h);
    await d.getByRole("textbox").nth(1).fill(a);
    await d.getByRole("button", { name: "Save result" }).click();
    await expect(d).toHaveCount(0);
  };
  await report("2", "0");
  await page.getByRole("tab", { name: /Bracket|Standings/ }).click();
  await page.getByRole("button", { name: /2/ }).filter({ hasText: /Ants|Bees|Cats|Dogs/ }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: "Clear result" }).click();
  await expect(page.getByText("of", { exact: false }).filter({ hasText: /of \d+ matches played/ }).first()).toBeVisible();
  await page.getByRole("tab", { name: "Matches" }).click();
  await expect(page.getByRole("button", { name: /^Report / }).first()).toBeVisible();
});

test("a retirement and a no-show send the other side through", async ({ page }) => {
  await page.goto("/tournaments/new?sport=badminton");
  await page.getByLabel("Tournament name").fill("Ankle Cup");
  await page.getByLabel("Teams or players, one per line").fill("Ana\nBea\nCam\nDee");
  await page.getByRole("button", { name: "Create tournament" }).click();
  const dialog = page.getByRole("dialog");
  await page.getByRole("button", { name: /^Report / }).first().click();
  await dialog.getByLabel("How did it end?").selectOption({ label: "Ana retired" });
  await expect(dialog.getByText("Dee goes through.")).toBeVisible();
  await dialog.getByRole("textbox").nth(0).fill("1");
  await dialog.getByRole("textbox").nth(1).fill("0");
  await dialog.getByRole("button", { name: "Save result" }).click();
  await expect(dialog).toHaveCount(0);
  await page.getByRole("button", { name: /^Report / }).first().click();
  await dialog.getByLabel("How did it end?").selectOption({ label: "Cam did not turn up" });
  await expect(dialog.getByRole("textbox")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Save result" }).click();
  await expect(dialog).toHaveCount(0);
  await page.getByRole("tab", { name: "Bracket" }).click();
  await expect(page.getByRole("button", { name: /Ana retired\. Winner Dee/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Cam did not turn up\. Winner Bea/ })).toBeVisible();
});
