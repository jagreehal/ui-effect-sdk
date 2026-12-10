import type { Page } from "@playwright/test"
import { expect, test } from "@playwright/test"
import type { createAgent } from "@ui-sdk/web/agent"

declare global {
  var agent: ReturnType<typeof createAgent>
}

const seat = (page: Page, name: string) =>
  page.getByRole("grid", { name: "Seats" }).getByRole("gridcell", {
    name,
    exact: true
  })

const selected = (page: Page, names: ReadonlyArray<string>) =>
  expect(async () => {
    for (const row of ["A", "B", "C"]) {
      for (const number of [1, 2, 3, 4]) {
        const name = `${row}${number}`

        expect(await seat(page, name).getAttribute("aria-selected"), name).toBe(
          String(names.includes(name))
        )
      }
    }
  }).toPass({ timeout: 5000 })

const status = (page: Page) => page.getByTestId("status")

const setValue = (page: Page, seats: ReadonlyArray<string>) =>
  page.evaluate(
    (seats) =>
      globalThis.agent.act({
        steps: [{ ref: "Seats", action: "setValue", args: [seats] }]
      }),
    seats
  )

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await page.waitForFunction(() => "agent" in globalThis)
})

test("a click selects a seat, and another clears it", async ({ page }) => {
  await selected(page, [])
  await seat(page, "A1").click()
  await selected(page, ["A1"])
  await seat(page, "A1").click()
  await selected(page, [])
})

test("the grid is one tab stop", async ({ page }) => {
  await expect(
    page.getByRole("grid", { name: "Seats" }).locator("[tabindex='0']")
  ).toHaveCount(1)
})

test("arrow keys move in two dimensions and stop at the edges", async ({ page }) => {
  await seat(page, "A1").focus()
  await page.keyboard.press("ArrowRight")
  await expect(seat(page, "A2")).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect(seat(page, "B2")).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowDown")
  await expect(seat(page, "C2")).toBeFocused()
  await page.keyboard.press("ArrowLeft")
  await page.keyboard.press("ArrowLeft")
  await expect(seat(page, "C1")).toBeFocused()
})

test("Space and Enter select", async ({ page }) => {
  await seat(page, "A1").focus()
  await page.keyboard.press("Space")
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Enter")
  await selected(page, ["A1", "A2"])
})

test("update refuses a fourth seat and B2", async ({ page }) => {
  await seat(page, "B2").click()
  await expect(status(page)).toHaveText("B2 is taken.")
  await selected(page, [])

  for (const name of ["A1", "A2", "A3", "A4"]) {
    await seat(page, name).click()
  }

  await expect(status(page)).toHaveText("Pick up to 3 seats.")
  await selected(page, ["A1", "A2", "A3"])
  await seat(page, "A3").click()
  await selected(page, ["A1", "A2"])
  await expect(status(page)).not.toHaveText("Pick up to 3 seats.")
})

test("the agent reads and sets the seats under the same rules", async ({ page }) => {
  expect((await setValue(page, ["C1", "C2"])).ok).toBe(true)
  await selected(page, ["C1", "C2"])
  expect((await setValue(page, ["A1", "B2"])).ok).toBe(false)
  await expect(status(page)).toHaveText("B2 is taken.")
  await selected(page, ["C1", "C2"])

  const snapshot = await page.evaluate(() => globalThis.agent.snapshot())

  expect(snapshot.find((c) => c.label === "Seats")?.["value"]).toEqual([
    "C1",
    "C2"
  ])
})
