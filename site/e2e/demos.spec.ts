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

test("Autocomplete: typing opens the suggestions, and one can be chosen", async ({ page }) => {
  await open(page, "/docs/components/autocomplete")

  const field = page.getByRole("combobox", { name: "Office city" })
  const options = page.getByRole("option")

  const expectState = async (
    value: string,
    cities: ReadonlyArray<string>,
    source: string
  ) => {
    const shown = cities.length > 0 ? "open" : "closed"

    await expect(field).toHaveValue(value)
    await expect(field).toHaveAttribute(
      "aria-expanded",
      String(shown === "open")
    )
    await expect(options.filter({ visible: true })).toHaveText([...cities])
    await expect(
      page.getByText(`Model: "${value}", ${shown}, last change from ${source}`)
    ).toBeVisible()
  }

  await field.click()
  await expectState("", [], "none yet")

  await field.pressSequentially("li")
  await expectState("li", ["Berlin", "Dublin", "Lisbon"], "keyboard")
  await page.getByRole("option", { name: "Lisbon" }).click()
  await expectState("Lisbon", [], "mouse")

  // Typing in the middle of the text keeps the caret there.
  await field.evaluate((el: HTMLInputElement) => el.setSelectionRange(2, 2))
  await page.keyboard.type("XYZ")
  await expect(field).toHaveValue("LiXYZsbon")
  await expect(page.getByText("Model: \"LiXYZsbon\"")).toBeVisible()

  await field.fill("")
  await field.pressSequentially("par")
  await expectState("par", ["Paris"], "keyboard")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expectState("Paris", [], "keyboard")

  await field.fill("mad")
  await expectState("mad", ["Madrid"], "keyboard")
  await page.keyboard.press("Escape")
  await expectState("mad", [], "keyboard")

  await field.fill("zzz")
  await expect(page.getByText("No cities found.", { exact: true }))
    .toBeVisible()
})

test("Date Picker: picking a day closes the calendar and returns focus", async ({ page }) => {
  await open(page, "/docs/components/date-picker")

  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const trigger = preview.locator("ui-date-picker-trigger button")
  const calendar = page.getByRole("dialog")

  await trigger.click()
  await expect(calendar).toBeVisible()
  await calendar.locator("ui-calendar-day[data-value='2026-10-20']").click()
  await expect(calendar).toBeHidden()
  await expect(preview.getByText("Model: 2026-10-20, closed, from mouse"))
    .toBeVisible()
  await expect(trigger).toBeFocused()

  await trigger.click()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Enter")
  await expect(calendar).toBeHidden()
  await expect(preview.getByText("Model: 2026-10-21, closed, from keyboard"))
    .toBeVisible()
})

test("Toast: the readout counts 1 event, then 2 events", async ({ page }) => {
  await open(page, "/docs/components/toast")

  const preview = page.getByRole("tabpanel", { name: "Preview" })
  const create = preview.getByRole("button", { name: "Create event" })

  await create.click()
  await expect(preview.getByText(/Model: 1 event,/)).toBeVisible()
  await create.click()
  await expect(preview.getByText(/Model: 2 events,/)).toBeVisible()
})
