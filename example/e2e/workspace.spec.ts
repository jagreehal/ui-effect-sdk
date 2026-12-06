// The Workspace page in Chromium: menu checkbox and radio items, a checkable
// tree, and a number input's scrub area. After every change, each element
// must show exactly what the Effect Model holds.
import type { Page } from "@playwright/test"
import type { createAgent } from "@ui-sdk/web/agent"
import { Schema } from "effect"
import assert from "node:assert/strict"
import { WorkspaceModel } from "../src/Workspace.ts"
import { expect, inSync, note, test } from "./fixtures.ts"

declare global {
  // workspace-main.ts puts ui-sdk's agent bridge here.
  var agent: ReturnType<typeof createAgent>
}

type Model = typeof WorkspaceModel.Type

const decodeModel = Schema.decodeUnknownSync(
  Schema.fromJsonString(WorkspaceModel)
)

const readPage = (page: Page) =>
  page.evaluate(() => {
    // oxlint-disable-next-line unicorn/consistent-function-scoping -- runs in the page, so it can't use module scope
    const q = <K extends keyof HTMLElementTagNameMap>(
      selector: string,
      tag: K
    ): HTMLElementTagNameMap[K] => {
      const el = document.querySelector<HTMLElementTagNameMap[K]>(selector)

      if (el?.localName !== tag) {
        throw new Error(`missing <${tag}> at ${selector}`)
      }

      return el
    }

    const tree = q("ui-tree", "ui-tree")

    return {
      model: q("output", "output").textContent,
      elements: {
        menuOpen: q("ui-menu", "ui-menu").open,
        grid: q("ui-menu-checkbox-item[value=grid]", "ui-menu-checkbox-item")
          .checked,
        wrap: q("ui-menu-checkbox-item[value=wrap]", "ui-menu-checkbox-item")
          .checked,
        sort: q("ui-menu-radio-group", "ui-menu-radio-group").value,
        selected: tree.value,
        expanded: [...tree.expanded],
        checked: [...tree.checked],
        zoom: q("ui-number-input", "ui-number-input").value,
        zoomText: document.querySelector<HTMLInputElement>(
          "ui-number-input-control input"
        )?.value
      }
    }
  })

const check = (page: Page, step: string, expect: Partial<Model>) =>
  inSync(step, async () => {
    const { elements, model: raw } = await readPage(page)
    const model = decodeModel(raw)

    assert.partialDeepStrictEqual(model, expect, `${step}: Model`)
    assert.equal(elements.menuOpen, model.menuOpen, `${step}: menu drifted`)
    assert.equal(elements.grid, model.grid, `${step}: Grid item drifted`)
    assert.equal(elements.wrap, model.wrap, `${step}: Word wrap item drifted`)
    assert.equal(elements.sort, model.sort, `${step}: sort radio group drifted`)
    assert.deepEqual(
      elements.selected,
      model.selected,
      `${step}: tree selection drifted`
    )
    assert.deepEqual(
      elements.expanded,
      model.expanded,
      `${step}: tree expanded drifted`
    )
    assert.deepEqual(
      elements.checked,
      model.checked,
      `${step}: tree checked drifted`
    )
    assert.equal(elements.zoom, model.zoom, `${step}: number input drifted`)
    assert.equal(
      elements.zoomText,
      model.zoom === null ? "" : String(model.zoom),
      `${step}: number text drifted`
    )
  })

interface Step {
  readonly ref: string
  readonly action: string
  readonly args: ReadonlyArray<unknown>
}

const act = (page: Page, step: Step) =>
  page.evaluate(
    ({ action, args, ref }) =>
      globalThis.agent.act({ steps: [{ ref, action, args: [...args] }] }),
    step
  )

test("Workspace stays in sync with its Model", async ({ page }) => {
  // The scrub area asks for pointer lock. Headless Chromium on Linux grants
  // it and drops it at once, ending the drag, so the scrub runs unlocked here
  // as it does on macOS.
  await page.addInitScript(() => {
    Element.prototype.requestPointerLock = () => Promise.resolve()
  })
  await page.goto("/workspace.html")
  await expect(page.locator("ui-number-input-control input").first())
    .toBeAttached()

  await check(page, "initial", { grid: true, sort: "name", zoom: 100 })

  // Menu
  await page.getByRole("button", { name: "View" }).click()
  await check(page, "menu: person opens", { menuOpen: true })
  await page.getByRole("menuitemcheckbox", { name: "Grid" }).click()
  await check(page, "menu: person unchecks Grid", { grid: false })

  if (!(await page.getByRole("menu").isVisible())) {
    await page.getByRole("button", { name: "View" }).click()
  }

  await page.getByRole("menuitemcheckbox", { name: "Word wrap" }).click()
  await check(page, "menu: Word wrap is refused", { wrap: false })

  if (!(await page.getByRole("menu").isVisible())) {
    await page.getByRole("button", { name: "View" }).click()
  }

  await page.getByRole("menuitemradio", { name: "size" }).click()
  await check(page, "menu: sorting by size is refused", { sort: "name" })

  if (!(await page.getByRole("menu").isVisible())) {
    await page.getByRole("button", { name: "View" }).click()
  }

  await page.getByRole("menuitemradio", { name: "date" }).click()
  await check(page, "menu: person sorts by date", { sort: "date" })

  if (await page.getByRole("menu").isVisible()) {
    await page.keyboard.press("Escape")
  }

  await check(page, "menu: closed", { menuOpen: false })

  // Tree
  await page.getByRole("treeitem", { name: "package.json" }).click()
  await check(page, "tree: person selects package.json", {
    selected: "package.json"
  })
  await page.getByRole("treeitem", { name: "secrets.env" }).click()
  await check(page, "tree: selecting secrets.env is refused", {
    selected: "package.json"
  })
  await page.getByRole("treeitem", { name: "src" }).click()
  await check(page, "tree: person opens src", { expanded: ["src"] })
  await page.getByRole("treeitem", { name: "docs" }).click()
  await check(page, "tree: opening docs closes src", { expanded: ["docs"] })
  await page.locator("ui-tree-item[value='package.json'] ui-tree-item-checkbox")
    .click()
  await check(page, "tree: person checks package.json", {
    checked: ["package.json"]
  })
  await page.locator("ui-tree-item[value='node_modules'] ui-tree-item-checkbox")
    .click()
  await check(page, "tree: checking node_modules is refused", {
    checked: ["package.json"]
  })
  await act(page, {
    ref: "Project files",
    action: "setValue",
    args: ["secrets.env"]
  })
  const before = decodeModel((await readPage(page)).model).selected

  await check(page, "tree: agent's secrets.env is refused", {
    selected: before
  })
  await act(page, {
    ref: "Project files",
    action: "setValue",
    args: ["docs/readme.md"]
  })
  await check(page, "tree: agent selects docs/readme.md", {
    selected: "docs/readme.md"
  })
  await act(page, {
    ref: "Project files",
    action: "setExpanded",
    args: [["src", "docs"]]
  })
  await check(page, "tree: agent opens both: rewritten to the new one", {
    expanded: ["src"]
  })

  // Number input: scrub area, step button, and the agent
  const scrub = await page.locator("ui-number-input-scrub-area").boundingBox()

  assert.ok(scrub)
  await page.mouse.move(scrub.x + scrub.width / 2, scrub.y + scrub.height / 2)
  await page.mouse.down()
  await page.mouse.move(
    scrub.x + scrub.width / 2 + 20,
    scrub.y + scrub.height / 2,
    { steps: 5 }
  )
  await check(page, "scrub: person drags right a little", {})
  note(
    `scrub: zoom after a short drag is ${
      String((await readPage(page)).elements.zoom)
    }`
  )
  await page.mouse.move(
    scrub.x + scrub.width / 2 + 600,
    scrub.y + scrub.height / 2,
    { steps: 20 }
  )
  await check(page, "scrub: dragging far right is clamped to 200", {
    zoom: 200
  })
  await page.mouse.move(
    scrub.x + scrub.width / 2 - 900,
    scrub.y + scrub.height / 2,
    { steps: 20 }
  )
  await page.mouse.up()
  await check(page, "scrub: dragging far left stops at the minimum", {
    zoom: 50
  })
  await page.getByRole("button", { name: "Zoom in" }).click()
  await check(page, "number: person presses Zoom in", { zoom: 60 })
  await act(page, { ref: "Zoom", action: "setValue", args: [900] })
  await check(page, "number: agent's 900 is clamped to 200", { zoom: 200 })
})
