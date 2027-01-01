import type { Page } from "@playwright/test"
import { expect, open, test } from "./fixtures.ts"

/** Records "<slot> <property>" for every transition that starts from now on. */
const record = (page: Page) =>
  page.evaluate(() => {
    document.addEventListener("transitionrun", (event) => {
      const slot = event.target instanceof HTMLElement
        ? event.target.dataset["slot"]
        : undefined

      document.documentElement.dataset["moved"] = `${
        document.documentElement.dataset["moved"] ?? ""
      }|${slot ?? ""} ${event.propertyName}`
    }, true)
  })

const moved = (page: Page) => page.locator("html")

const popups = [
  { entry: "popover", slot: "popover-content" },
  { entry: "menu", slot: "menu-content" },
  { entry: "select", slot: "select-content" },
  { entry: "date-picker", slot: "date-picker-content" },
  { entry: "dialog", slot: "dialog-content" },
  { entry: "alert-dialog", slot: "alert-dialog-content" }
]

for (const { entry, slot } of popups) {
  test(`${entry}: fades and scales in, and a quick Escape closes it`, async ({ page }) => {
    await open(page, `/docs/components/${entry}`)
    await record(page)

    const preview = page.getByRole("tabpanel", { name: "Preview", exact: true })
    const content = page.locator(`[data-slot="${slot}"]`).first()

    await preview.locator(`[data-slot="${entry}-trigger"]`).first().click()
    await page.keyboard.press("Escape")
    await expect(content).toBeHidden()
    await expect(moved(page)).toHaveAttribute(
      "data-moved",
      new RegExp(`${slot} opacity`)
    )
    await expect(moved(page)).toHaveAttribute(
      "data-moved",
      new RegExp(`${slot} scale`)
    )
  })
}

test("reduced motion keeps the fade and drops the scale", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await open(page, "/docs/components/popover")
  await record(page)

  const preview = page.getByRole("tabpanel", { name: "Preview", exact: true })

  await preview.getByRole("button", { name: "Share" }).click()
  await expect(moved(page)).toHaveAttribute(
    "data-moved",
    /popover-content opacity/
  )
  await expect(moved(page)).not.toHaveAttribute(
    "data-moved",
    /popover-content scale/
  )
})

test("Accordion: a panel's height opens and settles on its content", async ({ page }) => {
  await open(page, "/docs/components/accordion")
  await record(page)

  const preview = page.getByRole("tabpanel", { name: "Preview", exact: true })

  await preview.getByRole("button", { name: "What is your return policy?" })
    .click()
  await expect(moved(page)).toHaveAttribute(
    "data-moved",
    /accordion-panel height/
  )

  const panel = preview.locator("[data-slot=\"accordion-panel\"][data-open]")
    .filter({ hasText: "30 days" })

  await expect.poll(() =>
    panel.evaluate((element) =>
      element.getAnimations().length === 0 &&
      element.clientHeight > 0 &&
      element.clientHeight === element.scrollHeight
    )
  ).toBe(true)
})
