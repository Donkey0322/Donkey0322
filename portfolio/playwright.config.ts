import { defineConfig, devices } from "@playwright/test";

const production = process.env.E2E_PRODUCTION === "1";
const externalURL = production ? undefined : process.env.E2E_BASE_URL;
const port = production ? 3185 : 3000;
const baseURL = externalURL ?? `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  expect: { timeout: 15_000 },
  timeout: 60_000,
  reporter: [["list"]],
  // Verification must exercise this checkout's build, even with a running dev server.
  webServer: externalURL
    ? undefined
    : {
        command: `pnpm exec next ${production ? "start" : "dev"} --hostname 127.0.0.1 -p ${port}`,
        url: baseURL,
        reuseExistingServer: !production && !process.env.CI,
        timeout: 180_000,
      },
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
