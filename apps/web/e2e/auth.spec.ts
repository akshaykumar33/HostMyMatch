// Full sign-in journey against real Keycloak, core API and PostgreSQL.
// Needs: docker compose --profile standard up, the API on :4100 and the web app on :3100.
// Opt in with HMM_E2E_AUTH=1 (CI does not run Keycloak yet). Credentials are generated per run.
import { expect, test, type Page } from "@playwright/test";
import { randomBytes } from "node:crypto";

test.skip(!process.env.HMM_E2E_AUTH, "set HMM_E2E_AUTH=1 with Keycloak, the API and the web app running");

const run = randomBytes(4).toString("hex");
const password = () => `Pw-${randomBytes(12).toString("base64url")}`;

async function register(page: Page, email: string, first: string) {
  await page.goto("/account");
  await page.getByRole("link", { name: "Sign in or create an account" }).click();
  await page.getByRole("link", { name: "Register" }).click();
  await page.getByLabel("Email").fill(email);
  const pw = password();
  await page.getByRole("textbox", { name: "Password", exact: true }).fill(pw);
  await page.getByRole("textbox", { name: "Confirm password" }).fill(pw);
  await page.getByLabel("First name").fill(first);
  await page.getByLabel("Last name").fill("Tester");
  await page.getByRole("button", { name: "Register" }).click();
}

test("sign up, create an organization, invite a scorer who joins", async ({ browser }) => {
  const owner = await (await browser.newContext()).newPage();
  const ownerEmail = `owner-${run}@example.test`;
  await register(owner, ownerEmail, "Olive");
  await expect(owner.getByRole("heading", { name: "Account" })).toBeVisible({ timeout: 20_000 });
  await expect(owner.getByRole("main").getByText(ownerEmail)).toBeVisible();

  await owner.getByRole("main").getByLabel("Organization name").fill(`Club ${run}`);
  await owner.getByRole("main").getByLabel("Address").fill(`club-${run}`);
  await owner.getByRole("button", { name: "Create organization" }).click();
  await expect(owner.getByRole("heading", { name: `Club ${run}` })).toBeVisible();

  const scorerEmail = `scorer-${run}@example.test`;
  await owner.getByRole("main").getByLabel("Invite by email").fill(scorerEmail);
  await owner.getByRole("button", { name: "Create invite link" }).click();
  const link = await owner.getByRole("main").getByLabel("Invitation link").inputValue();
  expect(link).toContain("/invite?token=");

  // A different person opens the link, signs up with the invited email, and joins.
  const scorer = await (await browser.newContext()).newPage();
  await scorer.goto(link);
  await scorer.getByRole("link", { name: "Sign in to accept" }).click();
  await scorer.getByRole("link", { name: "Register" }).click();
  await scorer.getByRole("main").getByLabel("Email").fill(scorerEmail);
  const pw = password();
  await scorer.getByRole("textbox", { name: "Password", exact: true }).fill(pw);
  await scorer.getByRole("textbox", { name: "Confirm password" }).fill(pw);
  await scorer.getByRole("main").getByLabel("First name").fill("Sam");
  await scorer.getByRole("main").getByLabel("Last name").fill("Tester");
  await scorer.getByRole("button", { name: "Register" }).click();
  await scorer.getByRole("button", { name: "Join the organization" }).click();
  await expect(scorer.getByRole("heading", { name: `Club ${run}` })).toBeVisible();
  await expect(scorer.getByRole("main").getByText("scorer", { exact: true })).toBeVisible();
  // A scorer cannot invite: no invite form is offered (and the API refuses anyway).
  await expect(scorer.getByRole("main").getByLabel("Invite by email")).toHaveCount(0);

  // The owner now sees the scorer in the member list.
  await owner.reload();
  await expect(owner.getByRole("main").getByText(scorerEmail)).toBeVisible();

  // Using the same link again fails.
  await scorer.goto(link);
  await scorer.getByRole("button", { name: "Join the organization" }).click();
  await expect(scorer.getByRole("alert").filter({ hasText: "invalid, already used" })).toBeVisible();

  // Sign out ends the session.
  await owner.getByRole("button", { name: "Sign out" }).click();
  await owner.goto("/account");
  await expect(owner.getByRole("link", { name: "Sign in or create an account" })).toBeVisible();
});
