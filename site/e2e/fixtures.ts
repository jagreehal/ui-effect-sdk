// Every test fails on an unexpected console error or page error.
import type { Locator, Page } from "@playwright/test"
import { expect, test as base } from "@playwright/test"
import { readdirSync } from "node:fs"
import { join } from "node:path"
import { registryItems } from "../scripts/registry-items.ts"

export { expect }

export const test = base.extend<{ errorCollector: ReadonlyArray<string> }>({
  errorCollector: [
    async ({ browserName, page }, use) => {
      const errors: Array<string> = []

      page.on(
        "pageerror",
        (error) => errors.push(`pageerror: ${error.message}`)
      )
      page.on("console", (message) => {
        // Firefox reports a module it was still loading when the test went on
        // to another page. The other browsers report one that is missing.
        if (
          browserName === "firefox" &&
          message.text().includes("error loading dynamically imported module")
        ) {
          return
        }

        // Effect logs a failed view or command as "ERROR (#12)", at any level.
        if (
          message.type() === "error" ||
          /(?:ERROR|FATAL)(?:%c)? \(#\d+\)/.test(message.text())
        ) {
          errors.push(`console.${message.type()}: ${message.text()}`)
        }
      })

      await use(errors)

      // Checked last, once the test has opened what it opens, and polled, since
      // a page may still be loading.
      await expect.poll(
        () =>
          page.evaluate(() =>
            [...document.querySelectorAll(":not(:defined)")]
              .map((element) => element.localName)
          ),
        { message: "Every element is registered" }
      ).toEqual([])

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

/** Lets the page use the clipboard. Only Chromium grants it to a test, so elsewhere the page gets one in memory. */
export const allowClipboard = async (page: Page): Promise<void> => {
  const context = page.context()

  if (context.browser()?.browserType().name() === "chromium") {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])

    return
  }

  await page.addInitScript(() => {
    let held = ""

    navigator.clipboard.writeText = (text) => {
      held = text

      return Promise.resolve()
    }

    navigator.clipboard.readText = () => Promise.resolve(held)
  })
}

/** The styled example on a component or gallery page. */
export const styledPreview = (page: Page): Locator =>
  page.getByRole("tabpanel", { name: "Styled preview", exact: true })

/** Opens an item's gallery page, and gives its live example. */
export const openDemo = async (page: Page, name: string): Promise<Locator> => {
  await open(page, `/docs/gallery/${name}`)

  return styledPreview(page)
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
  ...names(join(docs, "components")).map((name) => `/docs/components/${name}`),
  "/docs/gallery",
  ...registryItems.map(({ name }) => `/docs/gallery/${name}`)
]
