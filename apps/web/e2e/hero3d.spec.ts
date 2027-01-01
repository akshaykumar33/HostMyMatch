import { expect, test, type Page } from "@playwright/test";

const scene = (page: Page) => page.locator("[data-scene]");

test("the 3D scene starts, and the page still works under it", async ({ page }) => {
  const errors: string[] = [];
  // React's page transition (layout.tsx) reports this when a second one interrupts it; nothing is lost but a fade.
  page.on("pageerror", (e) => { if (!e.message.startsWith("Transition was skipped")) errors.push(e.message); });
  await page.goto("/");
  await expect(scene(page)).toHaveAttribute("data-scene", /^(webgpu|webgl)$/, { timeout: 20_000 });
  await page.getByRole("main").getByRole("link", { name: "Create a tournament" }).first().click();
  await expect(page).toHaveURL(/tournaments\/new/);
  await page.goBack();
  await expect(scene(page)).toHaveAttribute("data-scene", /^(webgpu|webgl)$/, { timeout: 20_000 });
  expect(errors).toEqual([]);
});

test("without WebGPU the scene runs on WebGL", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, "gpu", { get: () => undefined }));
  await page.goto("/");
  await expect(scene(page)).toHaveAttribute("data-scene", "webgl", { timeout: 20_000 });
});

test("without any 3D a drawing takes its place", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "gpu", { get: () => undefined });
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/");
  await expect(scene(page)).toHaveAttribute("data-scene", "none", { timeout: 20_000 });
  await expect(scene(page).locator("svg")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Host. Play. Compete.");
});

test("the animation can be paused and played again", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Pause the animation" }).click({ timeout: 20_000 });
  const play = page.getByRole("button", { name: "Play the animation" });
  await expect(play).toBeVisible();
  await page.waitForTimeout(1000);
  const canvas = scene(page).locator("canvas");
  const first = await canvas.screenshot();
  await page.waitForTimeout(700);
  expect((await canvas.screenshot()).equals(first)).toBe(true);
  await play.click();
  await page.waitForTimeout(700);
  expect((await canvas.screenshot()).equals(first)).toBe(false);
});

test.describe("reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("the scene is one still picture and nothing waits for a scroll to appear", async ({ page }) => {
    await page.goto("/");
    await expect(scene(page)).toHaveAttribute("data-scene", /^(webgpu|webgl)$/, { timeout: 20_000 });
    await page.waitForTimeout(1000);
    // The visible screen: the scene is taller than a phone, and a shot of all of it would scroll the page.
    const first = await page.screenshot();
    await page.waitForTimeout(700);
    expect((await page.screenshot()).equals(first)).toBe(true);
    const hidden = await page.locator("[data-reveal]").evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== "1").length);
    expect(hidden).toBe(0);
  });
});
