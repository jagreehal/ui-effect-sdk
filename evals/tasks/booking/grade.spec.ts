import type { Page } from "@playwright/test"
import { expect, test } from "@playwright/test"
import type { createAgent } from "@ui-sdk/web/agent"

declare global {
  var agent: ReturnType<typeof createAgent>
}

const city = (page: Page) => page.getByRole("combobox", { name: "City" })

const breakfast = (page: Page) =>
  page.getByRole("switch", { name: "Breakfast" })

const late = (page: Page) => page.getByRole("switch", { name: "Late checkout" })
const refusal = "Late checkout needs breakfast."

const act = (page: Page, ref: string, on: boolean) =>
  page.evaluate(
    ([ref, on]) =>
      globalThis.agent.act({
        steps: [{ ref, action: "setChecked", args: [on] }]
      }),
    [ref, on] as const
  )

test.beforeEach(async ({ page }) => {
  await page.goto("/")
  await page.waitForFunction(() => "agent" in globalThis)
})

test("typing opens the matching cities", async ({ page }) => {
  await city(page).click()
  await city(page).pressSequentially("li")
  await expect(page.getByRole("option").filter({ visible: true })).toHaveText([
    /Berlin/,
    /Dublin/,
    /Lisbon/
  ])
})

test("choosing a city fills the field and closes the list", async ({ page }) => {
  await city(page).pressSequentially("par")
  await page.getByRole("option", { name: "Paris" }).click()
  await expect(city(page)).toHaveValue("Paris")
  await expect(page.getByRole("option").filter({ visible: true })).toHaveCount(
    0
  )
})

test("any text is allowed", async ({ page }) => {
  await city(page).pressSequentially("Oslo")
  await expect(city(page)).toHaveValue("Oslo")
})

test("late checkout is refused without breakfast", async ({ page }) => {
  await late(page).click()
  await expect(page.getByTestId("status")).toHaveText(refusal)
  await expect(late(page)).toHaveAttribute("aria-checked", "false")
})

test("turning breakfast off turns late checkout off", async ({ page }) => {
  await breakfast(page).click()
  await late(page).click()
  await expect(late(page)).toHaveAttribute("aria-checked", "true")
  await breakfast(page).focus()
  await page.keyboard.press("Space")
  await expect(late(page)).toHaveAttribute("aria-checked", "false")
  await expect(page.getByTestId("status")).not.toHaveText(refusal)
})

test("the agent gets the same rules", async ({ page }) => {
  expect((await act(page, "Late checkout", true)).ok).toBe(false)
  await expect(page.getByTestId("status")).toHaveText(refusal)
  expect((await act(page, "Breakfast", true)).ok).toBe(true)
  expect((await act(page, "Late checkout", true)).ok).toBe(true)
  await expect(late(page)).toHaveAttribute("aria-checked", "true")
})
