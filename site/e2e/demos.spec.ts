import { expect, open, test } from "./fixtures.ts"

test("Switch: a click flips aria-checked and the Model's readout", async ({ page }) => {
  await open(page, "/docs/components/switch")

  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const toggle = preview.getByRole("switch", { name: "Airplane mode" })

  await expect(toggle).toHaveAttribute("aria-checked", "false")
  await toggle.click()
  await expect(toggle).toHaveAttribute("aria-checked", "true")
  await expect(preview.getByText(/Model: on/)).toBeVisible()
})

test("Switch: Space on the focused switch goes through update", async ({ page }) => {
  await open(page, "/docs/components/switch")

  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const toggle = preview.getByRole("switch", { name: "Airplane mode" })

  await toggle.focus()
  await page.keyboard.press("Space")
  await expect(toggle).toHaveAttribute("aria-checked", "true")
  await expect(preview.getByText(/last change from keyboard/)).toBeVisible()
})

test("the Code tab shows the demo's source", async ({ page }) => {
  await open(page, "/docs/components/switch")

  await page.getByRole("tab", { name: "Code" }).click()
  await expect(page.getByText("switch-demo.ts")).toBeVisible()
  await expect(page.getByText(/Switch\.checked\(/)).toBeVisible()
})

test("Dialog: the trigger opens it and Escape closes it", async ({ page }) => {
  await open(page, "/docs/components/dialog")

  const preview = page.getByRole("tabpanel", { name: "Preview" })

  await preview.getByRole("button", { name: "Share" }).click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toBeHidden()
})

test("Select: choosing Editor reaches the Model", async ({ page }) => {
  await open(page, "/docs/components/select")

  const preview = page.getByRole("tabpanel", { name: "Preview" })

  await preview.getByRole("combobox").click()
  await page.getByRole("option", { name: "Editor" }).click()
  await expect(preview.getByText(/Model: editor/)).toBeVisible()
})

test("every component page with a demo hydrates it without errors", async ({ page }) => {
  await open(page, "/docs/components/tree")

  await expect(page.locator("[data-demo=tree]").first()).toBeVisible()
})

for (const { entry, label } of [
  { entry: "textarea", label: "Feedback" },
  { entry: "password-input", label: "Password" }
]) {
  test(`${entry}: the readout counts 1 character, then 2 characters`, async ({ page }) => {
    await open(page, `/docs/components/${entry}`)

    const preview = page.getByRole("tabpanel", { name: "Preview" })
    const field = preview.getByRole("textbox", { name: label })

    await field.pressSequentially("a")
    await expect(preview.getByText(/Model: 1 character,/)).toBeVisible()
    await field.pressSequentially("b")
    await expect(preview.getByText(/Model: 2 characters,/)).toBeVisible()
  })
}

test("Toast: the readout counts 1 event, then 2 events", async ({ page }) => {
  await open(page, "/docs/components/toast")

  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const create = preview.getByRole("button", { name: "Create event" })

  await create.click()
  await expect(preview.getByText(/Model: 1 event,/)).toBeVisible()
  await create.click()
  await expect(preview.getByText(/Model: 2 events,/)).toBeVisible()
})
