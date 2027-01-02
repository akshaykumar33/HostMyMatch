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
    await expect(page.getByRole("region", { name: "Goals" }).getByRole("listitem")).toHaveCount(6);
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

async function create(page: Page, name: string, format: string, entrants: string[], setup?: (page: Page) => Promise<void>) {
  await page.goto("/tournaments/new");
  await page.getByLabel("Tournament name").fill(name);
  await page.getByLabel("Sport or game").fill("Test game");
  await page.getByText(format, { exact: true }).click();
  if (setup) await setup(page);
  await page.getByLabel("Teams or players, one per line").fill(entrants.join("\n"));
  await page.getByRole("button", { name: "Create tournament" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
}

/** Reports every open match (home side wins 2-0, or wins the Swiss game) until none are left. */
async function playEverything(page: Page) {
  await page.getByRole("tab", { name: "Matches" }).click();
  for (let guard = 0; guard < 80; guard++) {
    const next = page.getByRole("button", { name: /^Report / }).first();
    if ((await next.count()) === 0) return;
    await next.click();
    const dialog = page.getByRole("dialog");
    const swissWin = dialog.getByRole("button", { name: / won$/ }).first();
    if (await swissWin.count()) {
      await swissWin.click();
    } else {
      const boxes = dialog.getByRole("textbox");
      await boxes.nth(0).fill("2");
      await boxes.nth(1).fill("0");
      await dialog.getByRole("button", { name: "Save result" }).click();
    }
    await expect(dialog).toBeHidden();
  }
  throw new Error("matches never ran out");
}

async function expectChampion(page: Page) {
  await page.getByRole("tab", { name: "Overview" }).click();
  await expect(page.getByText("Every match is played.")).toBeVisible();
  await expect(page.getByText("Finished")).toBeVisible();
}

const eight = ["Alpha", "Bravo", "Charlie", "Delta", "Echo", "Foxtrot", "Golf", "Hotel"];

test.describe("create and run every format", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/tournaments");
    await page.evaluate(() => localStorage.clear());
  });

  test("validation explains what is wrong", async ({ page }) => {
    await page.goto("/tournaments/new");
    await page.getByLabel("Tournament name").fill("Too small");
    await page.getByLabel("Teams or players, one per line").fill("Only one");
    await page.getByRole("button", { name: "Create tournament" }).click();
    await expect(page.getByText("Add at least two teams or players")).toBeVisible();
  });

  test("single elimination with byes, a level single game needs penalties", async ({ page }) => {
    await create(page, "Cup five", "Single elimination", eight.slice(0, 5));
    await page.getByRole("tab", { name: "Matches" }).click();
    await page.getByRole("button", { name: /^Report / }).first().click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("textbox").nth(0).fill("1");
    await dialog.getByRole("textbox").nth(1).fill("1");
    await dialog.getByRole("button", { name: "Save result" }).click();
    await expect(dialog.getByText("A level knockout match needs a tie-breaker result with a winner.")).toBeVisible();
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await playEverything(page);
    await expectChampion(page);
    await noHorizontalOverflow(page);
  });

  test("double elimination runs through the losers bracket and grand final", async ({ page }) => {
    await create(page, "Double eight", "Double elimination", eight);
    await playEverything(page);
    await expectChampion(page);
    await page.getByRole("tab", { name: "Bracket" }).click();
    await expect(page.getByRole("heading", { name: "Losers bracket" })).toBeVisible();
  });

  test("round robin league fills the table", async ({ page }) => {
    await create(page, "League four", "Round robin league", eight.slice(0, 4));
    await playEverything(page);
    await expectChampion(page);
  });

  test("groups then knockout draws the bracket once groups finish", async ({ page }) => {
    await create(page, "Groups eight", "Groups then knockout", eight);
    await playEverything(page);
    await expectChampion(page);
  });

  test("swiss plays every round", async ({ page }) => {
    await create(page, "Swiss six", "Swiss", eight.slice(0, 6), async (p) => {
      await p.getByLabel("Rounds", { exact: true }).fill("3");
    });
    await playEverything(page);
    await expectChampion(page);
  });
});

test.describe("sport profiles", () => {
  async function createSport(page: Page, sport: string, name: string, entrants: string[]) {
    await page.goto("/tournaments/new");
    await page.getByRole("group", { name: "Sport" }).getByText(sport, { exact: true }).click();
    await page.getByLabel("Tournament name").fill(name);
    await page.getByLabel("Teams or players, one per line").fill(entrants.join("\n"));
    await page.getByRole("button", { name: "Create tournament" }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  }

  test("cricket: picking the sport applies its rules, and a tied knockout needs a super over", async ({ page }) => {
    await page.goto("/tournaments/new");
    await page.getByRole("group", { name: "Sport" }).getByText("Cricket", { exact: true }).click();
    await expect(page.getByRole("heading", { name: "Cricket rules we apply" })).toBeVisible();
    await expect(page.getByText("A level knockout match goes to a super over.")).toBeVisible();
    await page.getByText("Single elimination", { exact: true }).click();
    await page.getByLabel("Tournament name").fill("Tape ball cup");
    await page.getByLabel("Teams or players, one per line").fill("Strikers\nWarriors");
    await page.getByRole("button", { name: "Create tournament" }).click();
    await page.getByRole("button", { name: /^Report / }).first().click();
    const d = page.getByRole("dialog");
    await d.getByRole("textbox").nth(0).fill("142");
    await d.getByRole("textbox").nth(1).fill("142");
    await expect(d.getByText("Level: super over")).toBeVisible();
    await d.getByRole("button", { name: "Save result" }).click();
    await expect(d.getByText(/super over result with a winner/)).toBeVisible();
    await d.getByRole("textbox").nth(2).fill("12");
    await d.getByRole("textbox").nth(3).fill("8");
    await d.getByRole("button", { name: "Save result" }).click();
    await expect(d).toBeHidden();
  });

  test("tennis: results are sets in a best-of-three series", async ({ page }) => {
    await createSport(page, "Tennis", "Club open", ["Asha", "Ben"]);
    await page.getByRole("button", { name: /^Report / }).first().click();
    const d = page.getByRole("dialog");
    await expect(d.getByText("Best of 3: enter sets won.")).toBeVisible();
    await d.getByRole("textbox").nth(0).fill("1");
    await d.getByRole("textbox").nth(1).fill("1");
    await d.getByRole("button", { name: "Save result" }).click();
    await expect(d.locator("[aria-live]")).not.toBeEmpty();
    await d.getByRole("textbox").nth(0).fill("2");
    await d.getByRole("button", { name: "Save result" }).click();
    await expect(d).toBeHidden();
  });

  for (const [sport, format] of [["Volleyball", "Round robin league"], ["Table tennis", "Groups then knockout"]] as const) {
    test(`${sport.toLowerCase()}: a league match is entered in sets, at the chosen length`, async ({ page }) => {
      await page.goto("/tournaments/new");
      await page.getByRole("group", { name: "Sport" }).getByText(sport, { exact: true }).click();
      await page.getByText(format, { exact: true }).click();
      await page.getByLabel("Match length").selectOption("3");
      await page.getByLabel("Tournament name").fill("Sets league");
      await page.getByLabel("Teams or players, one per line").fill("Ants\nBees\nCats\nDogs");
      await page.getByRole("button", { name: "Create tournament" }).click();
      await page.getByRole("tab", { name: "Matches" }).click();
      await page.getByRole("button", { name: /^Report / }).first().click();
      const d = page.getByRole("dialog");
      await expect(d.getByText(/^Best of 3: enter (sets|games) won\.$/)).toBeVisible();
      await d.getByRole("textbox").nth(0).fill("3");
      await d.getByRole("textbox").nth(1).fill("1");
      await d.getByRole("button", { name: "Save result" }).click();
      await expect(d.locator("[aria-live]")).not.toBeEmpty();
      await d.getByRole("textbox").nth(0).fill("2");
      await d.getByRole("button", { name: "Save result" }).click();
      await expect(d).toBeHidden();
    });
  }

  test("chess: games are entered as win, draw or loss", async ({ page }) => {
    await page.goto("/tournaments/new");
    await page.getByRole("group", { name: "Sport" }).getByText("Chess", { exact: true }).click();
    await page.getByText("Round robin league", { exact: true }).click();
    await page.getByLabel("Tournament name").fill("Club round robin");
    await page.getByLabel("Teams or players, one per line").fill("Kiran\nLeela\nMira");
    await page.getByRole("button", { name: "Create tournament" }).click();
    await page.getByRole("tab", { name: "Matches" }).click();
    await page.getByRole("button", { name: /^Report / }).first().click();
    const d = page.getByRole("dialog");
    await d.getByRole("button", { name: "Draw" }).click();
    await expect(d.getByRole("button", { name: "Draw" })).toHaveAttribute("aria-pressed", "true");
    await d.getByRole("button", { name: "Save result" }).click();
    await expect(d).toBeHidden();
  });

  test("judo: a contest is won or lost, never drawn", async ({ page }) => {
    await createSport(page, "Judo", "Dojo open", ["Aiko", "Bram"]);
    await page.getByRole("button", { name: /^Report / }).first().click();
    const d = page.getByRole("dialog");
    await expect(d.getByRole("button", { name: "Draw" })).toHaveCount(0);
    await d.getByRole("button", { name: "Bram won" }).click();
    await d.getByRole("button", { name: "Save result" }).click();
    await expect(d).toBeHidden();
    await expect(page.getByText("Every match is played.")).toBeVisible();
  });

  test("karate: a level bout needs a judges' decision", async ({ page }) => {
    await createSport(page, "Karate", "Kumite cup", ["Aiko", "Bram"]);
    await page.getByRole("button", { name: /^Report / }).first().click();
    const d = page.getByRole("dialog");
    await d.getByRole("textbox").nth(0).fill("0");
    await d.getByRole("textbox").nth(1).fill("0");
    await d.getByRole("textbox").nth(2).fill("3");
    await d.getByRole("textbox").nth(3).fill("2");
    await d.getByRole("button", { name: "Save result" }).click();
    await expect(d).toBeHidden();
  });
});
