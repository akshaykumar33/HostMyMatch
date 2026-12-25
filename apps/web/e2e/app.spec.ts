import { expect, test, type Page } from "@playwright/test";

async function noHorizontalOverflow(page: Page) {
  const { vw, docW } = await page.evaluate(() => ({ vw: innerWidth, docW: document.documentElement.scrollWidth }));
  expect(docW, "page is wider than the viewport").toBeLessThanOrEqual(vw);
}

test.describe("real World Cup 2022 bracket", () => {
  test("shows the real champion, final score and source", async ({ page }) => {
    await page.goto("/c/world-cup-2022");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/FIFA World Cup 2022/i);
    await expect(page.getByRole("region", { name: "Champion" })).toContainText("Argentina");
    await expect(page.getByText("4–2 on penalties").first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Wikipedia/ }).first()).toHaveAttribute("href", /wikipedia\.org/);
    await noHorizontalOverflow(page);
  });

  test("a bracket match opens its match page", async ({ page }) => {
    await page.goto("/c/world-cup-2022");
    await page.getByRole("link", { name: /Morocco 0, Spain 0, 3–0 on penalties/ }).click();
    await expect(page).toHaveURL(/\/m\/R1M7$/);
    await expect(page.getByText("Morocco advance.")).toBeVisible();
  });

  test("the final lists the real goals", async ({ page }) => {
    await page.goto("/c/world-cup-2022/m/R4M1");
    await expect(page.getByRole("listitem")).toHaveCount(6);
    await expect(page.getByText("Player of the match:")).toContainText("Lionel Messi");
    await noHorizontalOverflow(page);
  });
});

test.describe("real World Cup 2022 Group C", () => {
  test("shows the real table in the real order, with the top two through", async ({ page }) => {
    await page.goto("/c/world-cup-2022");
    await page.getByRole("link", { name: "Group C table" }).click();
    await expect(page).toHaveURL(/\/group-c$/);
    const rows = page.getByRole("table").getByRole("row");
    await expect(rows).toHaveCount(5); // header + 4 teams
    const teams = await page.getByRole("table").getByRole("rowheader").allTextContents();
    expect(teams.map((t) => t.replace("Through", "").replace(/^[A-Z]{3}/, "").trim())).toEqual(["Argentina", "Poland", "Mexico", "Saudi Arabia"]);
    await expect(page.getByRole("table").getByText("Through")).toHaveCount(2);
    await noHorizontalOverflow(page);
  });
});

test.describe("run your own knockout", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/new");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test("rejects fewer than two teams with a visible message", async ({ page }) => {
    await page.getByLabel("Teams, one per line").fill("Only team");
    await page.getByRole("button", { name: "Generate bracket" }).click();
    await expect(page.getByText("Add at least two teams")).toBeVisible();
  });

  test("five teams: three byes, results advance, a level match needs penalties, a champion is crowned", async ({ page }) => {
    await page.getByLabel("Competition name").fill("Inter-department cricket cup");
    await page.getByLabel("Teams, one per line").fill("Finance\nEngineering\nSales\nHR\nOperations");
    await expect(page.getByRole("complementary")).toContainText("Byes3");
    await page.getByRole("button", { name: "Generate bracket" }).click();

    await expect(page.getByRole("heading", { name: "Inter-department cricket cup" })).toBeVisible();
    await expect(page.getByLabel(/has a bye/)).toHaveCount(3);

    // Round one: the only real match is seed 4 v seed 5.
    await page.getByRole("button", { name: /HR versus Operations/ }).click();
    await page.getByLabel("HR", { exact: true }).fill("2");
    await page.getByLabel("Operations", { exact: true }).fill("2");
    await page.getByRole("button", { name: "Save result" }).click();
    await expect(page.getByText("A level knockout match needs a shoot-out score.")).toBeVisible();

    const shootout = page.getByRole("group", { name: /penalty shoot-out/ });
    await shootout.getByLabel("HR").fill("4");
    await shootout.getByLabel("Operations").fill("5");
    await page.getByRole("button", { name: "Save result" }).click();
    await expect(page.getByText("1 of 4 matches played")).toBeVisible();

    // Play the rest: the home side wins each remaining match 1–0.
    for (let i = 0; i < 3; i++) {
      await page.getByRole("button", { name: /versus .*, not played yet/ }).first().click();
      const inputs = page.getByRole("region").last().getByRole("textbox");
      await inputs.nth(0).fill("1");
      await inputs.nth(1).fill("0");
      await page.getByRole("button", { name: "Save result" }).click();
    }
    await expect(page.getByText("4 of 4 matches played")).toBeVisible();
    await expect(page.getByRole("region", { name: "Champion" })).toContainText("Finance");

    // State survives a reload (saved in this browser).
    await page.reload();
    await expect(page.getByText("4 of 4 matches played")).toBeVisible();
    await noHorizontalOverflow(page);
  });
});
