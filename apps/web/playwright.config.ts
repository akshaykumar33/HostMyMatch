import { defineConfig, devices } from "@playwright/test";

// Uses the locally installed Chrome (channel: "chrome") so no browser download is needed.
// Runs against a production build: `pnpm build` first, or let webServer start it.
// Set E2E_PORT when another program already uses 3100: an existing server on the port is reused, whoever owns it.
const port = process.env.E2E_PORT ?? "3100";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${port}`, channel: "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 1440, height: 1000 } } },
    { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  webServer: {
    command: `pnpm start -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
