import { defineConfig, devices } from "@playwright/test";

const porta = Number(process.env.PASTOREIO_E2E_PORT ?? 3100);
const origem = `http://127.0.0.1:${porta}`;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: {
    baseURL: origem,
    trace: "off",
    screenshot: "off",
    video: "off",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npx next start -p ${porta}`,
    url: `${origem}/login`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
