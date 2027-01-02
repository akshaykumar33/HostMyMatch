// Club tournaments end to end with the example accounts: Keycloak, the API and PostgreSQL.
// Needs pnpm demo:up, the API and the website. Opt in with HMM_E2E_AUTH=1. Each run leaves one "Club Night" tournament in
// the local Riverside Sports example club.
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

test.skip(!process.env.HMM_E2E_AUTH, "set HMM_E2E_AUTH=1 with Keycloak, the API and the web app running");

async function signIn(page: Page, who: string, next: string) {
  const password = readFileSync(join(process.cwd(), "../../infrastructure/local/.demo/password.txt"), "utf8").trim();
  await page.goto(`/auth/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email").fill(`${who}@example.test`);
  await page.getByRole("textbox", { name: "Password" }).fill(password);
  await page.getByRole("button", { name: "Sign In" }).click();
  await page.waitForURL((u) => u.pathname === new URL(next, "http://x").pathname, { timeout: 30_000 });
}

test("an organizer creates a club tournament; a scorer reports, corrects and sees the history", async ({ browser }) => {
  test.setTimeout(120_000);
  const name = `Club Night ${Date.now().toString(36)}`;
  const organizer = await (await browser.newContext()).newPage();
  await signIn(organizer, "organizer", "/tournaments/new");
  await organizer.getByLabel("Keep it in").selectOption({ label: "Riverside Sports" });
  await organizer.getByLabel("Tournament name").fill(name);
  await organizer.getByLabel("Teams or players, one per line").fill("Ants\nBees");
  await organizer.getByRole("button", { name: "Create tournament" }).click();
  await organizer.waitForURL(/\/host\/[0-9a-f-]{36}\/[0-9a-f-]{36}$/);
  await expect(organizer.getByRole("heading", { level: 1, name })).toBeVisible();

  const scorer = await (await browser.newContext()).newPage();
  await signIn(scorer, "scorer", new URL(organizer.url()).pathname);
  const dialog = scorer.getByRole("dialog");
  await scorer.getByRole("button", { name: /^Report / }).first().click();
  await dialog.getByRole("textbox").nth(0).fill("1");
  await dialog.getByRole("textbox").nth(1).fill("0");
  await dialog.getByRole("button", { name: "Save result" }).click();
  await expect(scorer.getByRole("region", { name: "Result history" }).getByRole("listitem")).toHaveCount(1);

  await scorer.getByRole("tab", { name: /Bracket|Standings/ }).click();
  await scorer.getByRole("tabpanel").getByRole("button").filter({ hasText: "Ants" }).first().click();
  await dialog.getByRole("textbox").nth(0).fill("0");
  await dialog.getByRole("textbox").nth(1).fill("2");
  await dialog.getByRole("button", { name: "Save result" }).click();
  await expect(dialog.getByText("Say why the result is changing.")).toBeVisible();
  await dialog.getByLabel("Why is it changing?").fill("Scores were swapped");
  await dialog.getByRole("button", { name: "Save result" }).click();
  await expect(dialog).toHaveCount(0);
  await scorer.getByRole("tab", { name: "Overview" }).click();
  const history = scorer.getByRole("region", { name: "Result history" });
  await expect(history.getByRole("listitem")).toHaveCount(2);
  await expect(history.getByText("Changed: Scores were swapped")).toBeVisible();

  // A scorer is not offered a club to create in.
  await scorer.goto("/tournaments/new");
  await expect(scorer.getByLabel("Tournament name")).toBeVisible();
  await expect(scorer.getByLabel("Keep it in")).toHaveCount(0);

  // Somebody from another club finds nothing at the same address.
  const outsider = await (await browser.newContext()).newPage();
  await signIn(outsider, "asha", new URL(organizer.url()).pathname);
  await expect(outsider.getByText("This page could not be found")).toBeVisible();
});

test("the dashboard lists the signed-in person's clubs with group and Swiss results", async ({ page }) => {
  await signIn(page, "owner", "/host");
  await expect(page.getByRole("main").getByText(/^Hello Olive Marsh\./)).toBeVisible();
  await expect(page.getByRole("main").getByText("Example", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Riverside Champions Cup/ }).filter({ visible: true }).first()).toBeVisible();
});
