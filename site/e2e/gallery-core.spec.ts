// The gallery's components with state of their own: every rule of `update`.
import { expect, openDemo, test } from "./fixtures.ts"

test("Editable: saves, tidies, refuses a blank name and cancels", async ({ page }) => {
  const demo = await openDemo(page, "editable")

  await demo.getByRole("button", { name: "Name: Kofi Mensah" }).click()
  await demo.getByRole("textbox", { name: "Name" }).fill("  ")
  await page.keyboard.press("Enter")
  await expect(demo.getByText("A name can't be blank, so it was kept."))
    .toBeVisible()
  await expect(demo.getByRole("button", { name: "Name: Kofi Mensah" }))
    .toBeFocused()

  await demo.getByRole("button", { name: "Edit Handle" }).click()
  await demo.getByRole("textbox", { name: "Handle" }).fill("New Name@")
  await demo.getByRole("button", { name: "Save Handle" }).click()
  await expect(demo.getByRole("button", { name: "Handle: @newname" }))
    .toBeVisible()

  await demo.getByRole("button", { name: "Edit Name" }).click()
  await demo.getByRole("textbox", { name: "Name" }).fill("Ada")
  await demo.getByRole("button", { name: "Cancel Name" }).click()
  await expect(demo.getByRole("button", { name: "Name: Kofi Mensah" }))
    .toBeFocused()

  await demo.getByRole("button", { name: "Edit Name" }).click()
  await demo.getByRole("textbox", { name: "Name" }).fill("Ada")
  await page.keyboard.press("Escape")
  await expect(demo.getByRole("button", { name: "Name: Kofi Mensah" }))
    .toBeFocused()

  // Leaving the field saves, so Tab goes on past Cancel and Save, which
  // Escape and Enter stand in for.
  await demo.getByRole("button", { name: "Edit Name" }).click()
  await demo.getByRole("textbox", { name: "Name" }).fill("Ada")
  await page.keyboard.press("Tab")
  await expect(demo.getByRole("button", { name: "Name: Ada" })).toBeVisible()
  await expect(page.locator("body")).not.toBeFocused()
})

test("Kanban: moves by keyboard and pointer, and a full column refuses", async ({ page }) => {
  const demo = await openDemo(page, "kanban")
  const doing = demo.getByRole("list", { name: "In progress" })

  await demo.getByRole("button", { name: "Move Write the docs" }).focus()
  await page.keyboard.press("Space")
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Space")
  await expect(doing.getByRole("listitem")).toHaveCount(3)
  await expect(doing).toContainText("Write the docs")

  await demo.getByRole("listitem").filter({ hasText: "Set up CI" }).dragTo(
    doing
  )
  await expect(demo.getByText("In progress is full, so Set up CI stayed in"))
    .toBeVisible()
  await expect(doing.getByRole("listitem")).toHaveCount(3)

  await demo.getByRole("listitem").filter({ hasText: "Set up CI" }).dragTo(
    demo.getByRole("list", { name: "Done" })
  )
  await expect(demo.getByRole("list", { name: "Done" })).toContainText(
    "Set up CI"
  )
})

test("Dropdown Menu: actions, a submenu, a checkbox and radios", async ({ page }) => {
  const demo = await openDemo(page, "dropdown-menu")
  const trigger = demo.getByRole("button", { name: "Open" })

  await trigger.click()
  await page.getByRole("menuitem", { name: "Invite" }).press("ArrowRight")
  await page.getByRole("menuitem", { name: "Link" }).click()
  await expect(demo.getByText("Chose Link invite.")).toBeVisible()

  await trigger.click()
  await page.getByRole("menuitemcheckbox", { name: "Status bar" }).click()
  await expect(demo.getByText("Status bar hidden.")).toBeVisible()
  await page.getByRole("menuitemradio", { name: "Top" }).click()
  await expect(page.getByRole("menuitemradio", { name: "Top" })).toBeChecked()
  await expect(demo.getByText("Panel at the top.")).toBeVisible()
})

test("Dialog: refuses a blank name, saves, and forgets a cancelled draft", async ({ page }) => {
  const demo = await openDemo(page, "dialog")
  const trigger = demo.getByRole("button", { name: "Edit profile" })
  const dialog = page.getByRole("dialog", { name: "Edit profile" })
  const name = dialog.getByRole("textbox", { name: "Name" })

  await trigger.click()
  await name.fill(" ")
  await dialog.getByRole("button", { name: "Save" }).click()
  await expect(dialog.getByText("A name can't be blank.")).toBeVisible()

  await name.fill("Ada")
  await dialog.getByRole("button", { name: "Save" }).click()
  await expect(dialog).toBeHidden()
  await expect(demo.getByText("Saved name: Ada")).toBeVisible()
  await expect(trigger).toBeFocused()

  await trigger.click()
  await name.fill("Nobody")
  await dialog.getByRole("button", { name: "Close" }).click()
  await expect(dialog).toBeHidden()
  await trigger.click()
  await expect(name).toHaveValue("Ada")
})

test("Tags Input: adds, splits, refuses and removes by key and button", async ({ page }) => {
  const demo = await openDemo(page, "tags-input")
  const field = demo.getByRole("textbox", { name: "Labels" })
  const tags = demo.locator("[data-slot=tag]")

  // A second "bread" stays in the field, with the reason.
  await field.fill("Bread")
  await field.press("Enter")
  await expect(demo.getByText("Bread is already in the list.")).toBeVisible()
  await expect(field).toHaveValue("Bread")
  await field.press("End")
  await page.keyboard.type(",")
  await expect(field).toHaveValue("Bread")
  // Nothing was added, so the parent hears nothing.
  await expect(demo.getByText("Every post keeps its recipe label."))
    .toBeVisible()

  // A comma adds, and the sixth label doesn't fit.
  await field.fill("Oven, rye, dark")
  await field.press("End")
  await page.keyboard.type(",")
  await expect(tags).toHaveText(["recipe", "bread", "slow", "oven", "rye"])
  await expect(demo.getByText("The list is full at 5.")).toBeVisible()
  await expect(field).toHaveValue("dark")

  // Refused tags stay apart, and editing them adds nothing until Enter.
  await field.fill("bread, slow")
  await expect(field).toHaveValue("bread, slow")
  await field.press("End")
  await page.keyboard.type("er")
  await expect(field).toHaveValue("bread, slower")
  await field.press("Backspace")
  await field.press("Backspace")
  await field.press("Enter")
  await expect(field).toHaveValue("bread, slow")
  await expect(tags).toHaveCount(5)

  // Pasting over them is a new list.
  await demo.getByRole("button", { name: "Remove rye" }).click()
  await field.fill("malt, spelt")
  await expect(tags).toHaveText(["recipe", "bread", "slow", "oven", "malt"])
  await demo.getByRole("button", { name: "Remove malt" }).click()
  await field.fill("rye")
  await field.press("Enter")

  // Backspace marks the last label, then removes it and marks the one before.
  await field.fill("")
  await field.press("Backspace")
  await expect(tags).toHaveCount(5)
  await expect(demo.getByText("rye is marked. Delete removes it."))
    .toBeVisible()
  await field.press("Backspace")
  await field.press("ArrowLeft")
  await field.press("Delete")
  await expect(tags).toHaveText(["recipe", "bread", "oven"])

  await demo.getByRole("button", { name: "Remove bread" }).click()
  await expect(tags).toHaveText(["recipe", "oven"])
  await expect(field).toBeFocused()

  // `update` keeps the recipe label.
  await demo.getByRole("button", { name: "Clear Labels" }).click()
  await expect(demo.getByText("The recipe label stays")).toBeVisible()
  await expect(tags).toHaveText(["recipe", "oven"])

  // A label that couldn't be removed stays the marked one.
  await field.press("ArrowLeft")
  await field.press("ArrowLeft")
  await field.press("Delete")
  await expect(demo.getByText("recipe is marked. Delete removes it."))
    .toBeVisible()
  await expect(tags).toHaveText(["recipe", "oven"])
})
