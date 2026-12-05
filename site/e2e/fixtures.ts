// Every test fails on an unexpected console error or page error.
import type { Page } from "@playwright/test"
import { expect, test as base } from "@playwright/test"
import { readdirSync } from "node:fs"
import { join } from "node:path"

export { expect }

export const test = base.extend<{ errorCollector: ReadonlyArray<string> }>({
  errorCollector: [
    async ({ page }, use) => {
      const errors: Array<string> = []

      page.on(
        "pageerror",
        (error) => errors.push(`pageerror: ${error.message}`)
      )
      page.on("console", (message) => {
        if (message.type() === "error") {
          errors.push(`console.error: ${message.text()}`)
        }
      })

      await use(errors)

      expect(errors, `Unexpected browser errors:\n${errors.join("\n")}`)
        .toEqual([])
    },
    { auto: true }
  ]
})

/**
 * Opens a page and waits until it is live: main.ts puts ui-sdk's agent
 * bridge on globalThis after hydration starts and the page's elements are
 * defined.
 */
export const open = async (page: Page, path: string): Promise<void> => {
  const response = await page.goto(path)

  expect(response?.status(), `${path} status`).toBe(200)
  await page.waitForFunction(() => "agent" in globalThis)
}

const docs = join(import.meta.dirname, "..", "..", "docs")

const names = (dir: string): Array<string> =>
  readdirSync(dir).filter((file) =>
    file.endsWith(".md") && file !== "README.md"
  )
    .map((file) => file.slice(0, -".md".length))

/** Every prerendered route, as entry.server.ts lists them. */
export const routes: ReadonlyArray<string> = [
  "/",
  "/docs/components",
  "/docs/introduction",
  ...names(docs).map((name) => `/docs/${name}`),
  ...names(join(docs, "components")).map((name) => `/docs/components/${name}`)
]
