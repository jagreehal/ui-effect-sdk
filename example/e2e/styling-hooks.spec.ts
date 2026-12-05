// Where each part puts its state attributes. A part that wraps a native
// control, like <ui-select-trigger> around its <button>, sets data-slot,
// data-open and the rest on that control, not on itself. scripts/generate.ts
// names that element on each component page from scripts/hook-targets.json;
// this suite renders ui-sdk's own examples and checks the file still holds.
import { existsSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { byEntry } from "../../scripts/elements.ts"
import { expect, test } from "./fixtures.ts"

const webDir = dirname(
  createRequire(import.meta.url).resolve("@ui-sdk/web/package.json")
)

const targets: Record<string, ReadonlyArray<string>> = JSON.parse(
  readFileSync(
    join(import.meta.dirname, "..", "..", "scripts", "hook-targets.json"),
    "utf8"
  )
)

// ui-sdk's examples, without their <script> tags: the bundle registers the elements.
const examples = (entry: string): Array<string> => {
  const file = join(webDir, "docs", "components", `${entry}.md`)

  // An entry without its own page, like overlays, has no examples.
  return existsSync(file)
    ? [...readFileSync(file, "utf8").matchAll(/^```html\n([\s\S]*?)^```$/gm)]
      .map(([, html = ""]) => html.replaceAll(/<script[\s\S]*?<\/script>/g, ""))
    : []
}

const origin = "http://ui-sdk.test"

// oxlint-disable-next-line unicorn/no-array-sort -- sorts a fresh copy; toSorted needs ES2023 lib
const sorted = (set: Set<string>) => [...set].sort()

for (const [entry, elements] of byEntry) {
  test(`${entry}: state attributes are where the docs say`, async ({ page }) => {
    // ui-sdk's browser bundle, which loads each entry as its tags appear.
    await page.route(`${origin}/**`, (route) => {
      const path = new URL(route.request().url()).pathname

      return path === "/"
        ? route.fulfill({
          contentType: "text/html",
          body:
            `<!doctype html><script type="module" src="/web.js"></script><div id="root"></div>`
        })
        : route.fulfill({
          contentType: "text/javascript",
          body: readFileSync(join(webDir, "browser", path))
        })
    })
    // The examples' images aren't in the package: any image is a blank pixel.
    await page.route(/\.(png|jpe?g|webp)(\?|$)/, (route) =>
      route.fulfill({
        contentType: "image/gif",
        headers: { "access-control-allow-origin": "*" },
        body: Buffer.from(
          "R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==",
          "base64"
        )
      }))
    await page.goto(origin)

    const tags = new Set(elements.map((el) => el.tag))
    const seen = new Map<string, Set<string>>()

    for (const html of examples(entry)) {
      const found = await page.evaluate(async (markup) => {
        const root = document.querySelector("#root")

        if (root === null) {
          throw new Error("no #root")
        }

        root.innerHTML = markup

        const all = [...root.querySelectorAll("*")]

        // oxlint-disable-next-line unicorn/consistent-function-scoping -- runs in the browser, inside evaluate
        const wait = (ms: number) =>
          new Promise((resolve) => {
            setTimeout(resolve, ms)
          })

        await Promise.all(
          [...new Set(all.map((el) => el.localName))].flatMap((tag) =>
            tag.startsWith("ui-")
              ? [Promise.race([customElements.whenDefined(tag), wait(2000)])]
              : []
          )
        )
        await wait(100)

        // oxlint-disable-next-line unicorn/consistent-function-scoping -- runs in the browser, inside evaluate
        const owner = (el: Element) => {
          let parent = el.parentElement

          while (parent !== null && !parent.localName.startsWith("ui-")) {
            parent = parent.parentElement
          }

          return parent
        }

        return [...root.querySelectorAll("*")].flatMap((el) => {
          if (!el.localName.startsWith("ui-")) {
            return []
          }

          if (el.hasAttribute("data-slot")) {
            return [[el.localName, "self"] as const]
          }

          const child = [...el.querySelectorAll("[data-slot]")].find((c) =>
            !c.localName.startsWith("ui-") && owner(c) === el
          )

          return [[el.localName, child?.localName] as const]
        })
      }, html)

      for (const [tag, target] of found) {
        if (tags.has(tag) && target !== undefined) {
          seen.set(tag, (seen.get(tag) ?? new Set()).add(target))
        }
      }
    }

    const observed: Record<string, Array<string>> = {}

    for (const [tag, set] of seen) {
      if ([...set].some((t) => t !== "self")) {
        observed[tag] = sorted(set)
      }
    }

    expect(
      observed,
      "Update scripts/hook-targets.json, then run pnpm generate"
    ).toEqual(
      Object.fromEntries(
        Object.entries(targets).filter(([tag]) => seen.has(tag))
      )
    )
  })
}
