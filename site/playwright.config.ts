import { defineConfig, devices } from "@playwright/test"

const port = 4173

// The suite drives the prerendered site: pnpm build, then vite preview.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: process.env["CI"] !== undefined,
  retries: process.env["CI"] === undefined ? 0 : 2,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${String(port)}`,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    actionTimeout: 10_000,
    navigationTimeout: 20_000
  },
  expect: { timeout: 7500 },
  timeout: 60_000,
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Its own pretend microphone, with the permission already given.
        launchOptions: {
          args: [
            "--use-fake-device-for-media-stream",
            "--use-fake-ui-for-media-stream"
          ]
        }
      }
    },
    {
      name: "firefox",
      testMatch: /gallery/,
      use: { ...devices["Desktop Firefox"] }
    },
    {
      name: "webkit",
      testMatch: /gallery/,
      use: { ...devices["Desktop Safari"] }
    }
  ],
  webServer: {
    command: `pnpm build && pnpm exec vite preview --port ${
      String(port)
    } --strictPort`,
    url: `http://localhost:${String(port)}`,
    reuseExistingServer: process.env["CI"] === undefined,
    timeout: 180_000
  }
})
