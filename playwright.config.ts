import { defineConfig, devices } from "@playwright/test"

const port = 5173

// Firefox and WebKit run the suites where browsers differ: every controlled
// key, typing and the caret, overlays, focus and Escape. `pnpm test:e2e` is
// Chromium only; `pnpm test:browsers` runs these in the other two.
const crossBrowser = [
  "contract.spec.ts",
  "token-input.spec.ts",
  "text-editing.spec.ts",
  "combos.spec.ts",
  "transfer-list.spec.ts"
]

export default defineConfig({
  testDir: "./example/e2e",
  fullyParallel: true,
  forbidOnly: process.env["CI"] !== undefined,
  retries: process.env["CI"] === undefined ? 0 : 2,
  reporter: process.env["CI"] === undefined
    ? [["list"]]
    : [["list"], ["html", { open: "never" }]],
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
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "firefox",
      testMatch: crossBrowser,
      use: { ...devices["Desktop Firefox"] }
    },
    {
      name: "webkit",
      testMatch: crossBrowser,
      use: { ...devices["Desktop Safari"] }
    }
  ],
  webServer: {
    // The server-rendered page is built first, then the example is served.
    command: `pnpm prerender && vite example --port ${
      String(port)
    } --strictPort`,
    url: `http://localhost:${String(port)}`,
    reuseExistingServer: process.env["CI"] === undefined,
    timeout: 120_000
  }
})
