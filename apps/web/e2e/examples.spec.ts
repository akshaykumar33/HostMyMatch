import { expect, test } from "@playwright/test";

test("examples can be loaded beside your own tournaments, are marked, and can be removed", async ({ page }) => {
  await page.goto("/tournaments/new");
  await page.getByLabel("Tournament name").fill("My own cup");
  await page.getByLabel("Teams or players, one per line").fill("Aiko\nBram");
  await page.getByRole("button", { name: "Create tournament" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "My own cup" })).toBeVisible();

  await page.goto("/tournaments");
  await page.getByRole("button", { name: "Load examples" }).click();
  const cards = page.getByRole("main").getByRole("listitem");
  await expect(page.getByText("26 tournaments, 25 of them examples")).toBeVisible();
  await expect(cards.filter({ hasText: "Example" })).toHaveCount(25);
  await page.getByRole("button", { name: "Remove examples" }).click();
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("My own cup");
});

test("an example of every format opens and can be scored", async ({ page }) => {
  await page.goto("/tournaments");
  await page.getByRole("button", { name: "Load examples" }).click();
  for (const id of ["karate-open", "esports-major", "badminton-league", "football-cup", "chess-open"]) {
    await page.goto(`/tournaments/example-${id}`);
    await expect(page.getByText("Example", { exact: true })).toBeVisible();
    await page.getByRole("tab", { name: "Matches" }).click();
    await expect(page.getByRole("button", { name: /^Report / }).first()).toBeVisible();
  }
});
