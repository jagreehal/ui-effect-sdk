// A Token Input whose value the Model controls, with an @ trigger menu inside,
// next to one that keeps its own value.
import type { Page } from "@playwright/test"
import { expect, test } from "./fixtures.ts"

const editor = (page: Page, name: string) =>
  page.getByRole("textbox", { name, exact: true })

const menu = (page: Page, id: string) =>
  page.locator(`#${id} ui-trigger-menu-content`)

const model = (page: Page) => page.getByTestId("model")

test.beforeEach(async ({ page }) => {
  await page.goto("/token-input.html")
  await expect(editor(page, "Model value")).toBeAttached()
})

test("@ opens the trigger menu in a token input that keeps its own value", async ({ page }) => {
  await editor(page, "Own value").click()
  await page.keyboard.type("hi @k")
  await expect(menu(page, "uncontrolled")).toHaveAttribute("data-open")
})

// ui-sdk tells the trigger menu only about edits it
// commits, and writes a canceled edit back as a program's edit, which never
// opens the menu. This asserts that exact behaviour: the text reaches the
// Model, and the menu stays closed while the uncontrolled one opens. When
// ui-sdk changes this, expect the menu open.
test("@ doesn't open the trigger menu in a token input the Model controls", async ({ page }) => {
  await editor(page, "Own value").click()
  await page.keyboard.type("@k")
  await expect(menu(page, "uncontrolled")).toHaveAttribute("data-open")
  await page.keyboard.press("Escape")

  await editor(page, "Model value").click()
  await page.keyboard.type("hi @k")
  await expect(model(page)).toContainText("hi @k")
  // The uncontrolled menu opened within this time above; an absence can't be polled.
  // oxlint-disable-next-line anti-slop/no-fixed-sleep
  await page.waitForTimeout(1000)
  await expect(menu(page, "controlled")).not.toHaveAttribute("data-open")
})

test("the caret stays where the person typed, and a refused edit shows the Model", async ({ page }) => {
  const field = editor(page, "Model value")

  await field.click()
  await page.keyboard.type("hello")
  await expect(model(page)).toContainText("hello")
  await field.evaluate((el) => {
    if (el.firstChild !== null) {
      getSelection()?.collapse(el.firstChild, 2)
    }
  })
  await page.keyboard.type("X")
  await expect(model(page)).toContainText("heXllo")
  await expect.poll(() => field.evaluate(() => getSelection()?.anchorOffset))
    .toBe(3)

  await page.keyboard.type("!")
  await expect(field).toHaveText("heXllo")
  await expect(model(page)).toContainText("heXllo")
})
