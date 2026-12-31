// The overlays, menus, disclosure and navigation components of the gallery,
// driven through their real controls.
import type { Locator } from "@playwright/test"
import { expect, openDemo, test } from "./fixtures.ts"

const boxOf = async (locator: Locator) => {
  const box = await locator.boundingBox()

  if (box === null) {
    throw new Error("The element isn't on screen")
  }

  return box
}

test("hover-card opens on hover and counts previews", async ({ page }) => {
  const preview = await openDemo(page, "hover-card")
  const link = preview.getByRole("link").first()
  const before = await preview.locator("output").textContent()

  const card = preview.getByText("Maps old ports")

  await expect(card).toBeHidden()
  await link.hover()
  await expect(card).toBeVisible()
  await expect(preview.locator("output")).not.toHaveText(before ?? "")
  await page.keyboard.press("Escape")
  await expect(card).toBeHidden()
})

test("sheet refuses a berth that doesn't exist and returns the focus", async ({ page }) => {
  const preview = await openDemo(page, "sheet")

  for (const side of ["Left", "Right", "Top", "Bottom"]) {
    const trigger = preview.getByRole("button", { name: side, exact: true })

    await trigger.click()
    await expect(page.getByRole("dialog")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toHaveCount(0)
    await expect(trigger).toBeFocused()
  }

  await preview.getByRole("button", { name: "Right", exact: true }).click()

  const dialog = page.getByRole("dialog")
  const berth = dialog.getByRole("textbox").last()

  await berth.fill("nowhere")
  await berth.press("Enter")
  await expect(dialog).toBeVisible()
  await expect(berth).toHaveAttribute("aria-invalid", "true")
  await berth.fill("b12")
  await expect(dialog).toContainText(
    "A berth is a capital letter and one or two digits, such as B12."
  )
  await berth.fill("C7")
  await berth.press("Enter")
  await expect(dialog).toHaveCount(0)
  await expect(preview.locator("output")).toContainText("C7")
})

test("command filters, and runs from the list and the palette", async ({ page }) => {
  const preview = await openDemo(page, "command")
  const input = preview.getByRole("combobox").first()

  await input.fill("zzzz")
  await expect(preview.getByRole("option")).toHaveCount(0)
  await input.fill("log")
  await expect(preview.getByRole("option").first()).toBeVisible()
  await input.press("Enter")
  await expect(preview.locator("output")).toHaveText(/^Ran .*log/iu)

  await page.keyboard.press("ControlOrMeta+j")

  const dialog = page.getByRole("dialog")

  await expect(dialog.getByRole("combobox")).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
})

test("alert-dialog can't be dismissed while it deletes", async ({ page }) => {
  const preview = await openDemo(page, "alert-dialog")
  const trigger = preview.getByRole("button", { name: "Delete logbook" })
  const dialog = page.getByRole("alertdialog")

  await trigger.click()
  await dialog.getByRole("button", { name: "Keep it" }).click()
  await expect(dialog).toHaveCount(0)
  await expect(preview.locator("output")).toHaveText(/212 entries/u)

  await trigger.click()
  await dialog.getByRole("button", { name: "Delete logbook" }).click()
  await expect(dialog.getByRole("button", { name: "Deleting…" })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(dialog.getByRole("button", { name: "Deleting…" })).toBeVisible()
  await expect(preview.locator("output")).toHaveText("The logbook was deleted.")
  await expect(dialog).toHaveCount(0)

  await preview.getByRole("button", { name: "Follow my boat" }).click()
  await dialog.getByRole("button", { name: "Allow" }).click()
  await expect(preview.locator("output"))
    .toHaveText("The map follows the boat now.")
})

test("drawer refuses a full sailing and books a free one", async ({ page }) => {
  const preview = await openDemo(page, "drawer")

  await preview.getByRole("button", { name: "From the right" }).click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)

  await preview.getByRole("button", { name: "From the bottom" }).click()

  const dialog = page.getByRole("dialog")

  await dialog.getByRole("button", { name: "Book" }).click()
  await expect(dialog.getByText("Pick a time first.")).toBeVisible()
  await dialog.getByText("9:30").first().click()
  await expect(dialog.getByText("The 9:30 boat is full.")).toBeVisible()
  await expect(dialog.getByRole("radio", { checked: true })).toHaveCount(0)
  await dialog.getByText("7:00").first().click()
  await expect(dialog.getByRole("radio", { name: "7:00" })).toBeChecked()
  await dialog.getByRole("button", { name: "Book" }).click()
  await expect(preview.locator("output"))
    .toHaveText("Booked the 7:00 sailing.")
})

test("popover refuses a width out of range", async ({ page }) => {
  const preview = await openDemo(page, "popover")
  const trigger = preview.getByRole("button", { name: "Resize the bar" })

  await trigger.click()

  const width = page.getByLabel("Width", { exact: true })

  await width.fill("900")
  await width.press("Enter")
  await expect(width).toHaveAttribute("aria-invalid", "true")
  await width.fill("80")
  await width.press("Enter")
  await expect(width).toBeHidden()
  await expect(preview.locator("output"))
    .toHaveText("The bar is 80 pixels wide.")
  await expect(trigger).toBeFocused()
})

test("tooltip follows the Model and shows on focus", async ({ page }) => {
  const preview = await openDemo(page, "tooltip")
  const save = preview.getByRole("button", { name: "Add to reading list" })

  await save.hover()
  await expect(page.getByRole("tooltip").getByText("Add to reading list"))
    .toBeVisible()
  await save.click()
  await expect(page.getByRole("tooltip").getByText("Remove from reading list"))
    .toBeVisible()
  await expect(preview.locator("output")).toHaveText("On your reading list.")
  await page.keyboard.press("Tab")
  await expect(page.getByRole("tooltip").getByText("⌘B")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("tooltip").getByText("⌘B")).toBeHidden()
})

test("hint opens to say why publishing was refused", async ({ page }) => {
  const preview = await openDemo(page, "hint")
  const publish = preview.getByRole("button", { name: "Publish" })

  await publish.click()
  await expect(page.getByRole("tooltip").getByText("It needs a title first."))
    .toBeVisible()
  await expect(preview.locator("output")).toHaveText("Draft: no title yet")
  await preview.getByRole("button", { name: "Add a title" }).click()
  await publish.click()
  await expect(preview.locator("output")).toHaveText("Published.")
  await preview.getByRole("button", { name: "Add a title" }).click()
  await expect(preview.locator("output")).toHaveText("Published.")
})

test("toggle-tooltip opens and closes on a press", async ({ browser }) => {
  const context = await browser.newContext({
    hasTouch: true,
    viewport: { width: 390, height: 844 }
  })

  const page = await context.newPage()
  const preview = await openDemo(page, "toggle-tooltip")
  const button = preview.getByRole("button", { name: "About shore power" })
  const note = page.getByRole("tooltip").getByText("Measured at your berth")

  await button.tap()
  await expect(note).toBeVisible()
  await button.tap()
  await expect(note).toBeHidden()
  await context.close()
})

test("accordion keeps one section open, by pointer and keyboard", async ({ page }) => {
  const preview = await openDemo(page, "accordion")
  const weather = preview.getByRole("button", { name: /weather/u })
  const bring = preview.getByRole("button", { name: /bring/u })

  await expect(weather).toHaveAttribute("aria-expanded", "true")
  await bring.click()
  await expect(bring).toHaveAttribute("aria-expanded", "true")
  await expect(weather).toHaveAttribute("aria-expanded", "false")
  await expect(preview.getByText("We call you the evening before")).toBeHidden()
  await bring.press("Enter")
  await expect(bring).toHaveAttribute("aria-expanded", "false")
  await expect(preview.getByText("Shoes with a soft sole")).toBeHidden()
})

test("collapsible shows and hides the details", async ({ page }) => {
  const preview = await openDemo(page, "collapsible")

  await expect(preview.getByText("Coastal Post")).toBeHidden()
  await preview.getByRole("button", { name: "Show parcel details" }).click()
  await expect(preview.getByText("Coastal Post")).toBeVisible()
  await preview.getByRole("button", { name: "Hide parcel details" })
    .press("Enter")
  await expect(preview.getByText("Coastal Post")).toBeHidden()
})

test("menubar moves between menus and keeps its choices", async ({ page }) => {
  const preview = await openDemo(page, "menubar")
  const note = preview.locator("output")

  await preview.getByRole("menuitem", { name: "File" }).click()
  await expect(page.getByRole("menuitem", { name: /New chart/u })).toBeVisible()
  await page.keyboard.press("ArrowRight")

  const undo = page.getByRole("menuitem", { name: /Undo/u })

  await expect(undo).toHaveAttribute("aria-disabled", "true")
  await page.getByRole("menuitem", { name: /Paste waypoint/u }).click()
  await expect(note).toHaveText("Chose Paste waypoint.")
  // Printing changes nothing, so the paste can still be undone.
  await preview.getByRole("menuitem", { name: "File" }).click()
  await page.getByRole("menuitem", { name: /Print/u }).click()
  await expect(note).toHaveText("Chose Print.")
  await preview.getByRole("menuitem", { name: "Edit" }).click()
  await expect(undo).not.toHaveAttribute("aria-disabled", "true")
  await undo.click()
  await expect(note).toHaveText("Chose Undo.")

  await preview.getByRole("menuitem", { name: "File" }).click()
  await page.getByRole("menuitem", { name: "Share" }).hover()
  await page.getByRole("menuitem", { name: "Send to crew" }).click()
  await expect(note).toHaveText("Chose Send to crew.")

  await preview.getByRole("menuitem", { name: "View" }).click()
  await page.getByRole("menuitemcheckbox", { name: "Lighthouses" }).click()
  await expect(note).toHaveText("Lighthouses shown.")
  await page.keyboard.press("Escape")
  await preview.getByRole("menuitem", { name: "View" }).click()
  await page.getByRole("menuitemradio", { name: "Fathoms" }).click()
  await expect(note).toHaveText("Depths in fathoms.")
})

test("context-menu acts on its own file and refuses a read-only one", async ({ page }) => {
  const preview = await openDemo(page, "context-menu")
  const note = preview.locator("output")
  const tides = preview.getByRole("group", { name: "Tide table.pdf" })
  const route = preview.getByRole("group", { name: "Old route.gpx" })

  await tides.click({ button: "right" })
  await page.getByRole("menuitem", { name: "Delete" }).click()
  await expect(note).toContainText("Tide table.pdf is read-only.")
  await expect(tides).toBeVisible()

  await tides.focus()
  await page.keyboard.press("Shift+F10")
  await page.getByRole("menuitemradio", { name: "Read and write" }).click()
  await expect(note).toHaveText("Tide table.pdf is writable.")
  await page.keyboard.press("Escape")
  // It fades out, so wait before another file's menu opens.
  await expect(page.getByRole("menu")).toHaveCount(0)

  await route.click({ button: "right" })
  await page.getByRole("menuitem", { name: "Send to" }).hover()
  await page.getByRole("menuitem", { name: "Phone" }).click()
  await expect(note).toHaveText("Chose send to phone for Old route.gpx.")
  await route.click({ button: "right" })
  await page.getByRole("menuitemcheckbox", { name: "Starred" }).click()
  await expect(note).toHaveText("Starred Old route.gpx.")
  await page.keyboard.press("Escape")
  await route.click({ button: "right" })
  await page.getByRole("menuitem", { name: "Delete" }).click()
  await expect(route).toHaveCount(0)
})

test("action-bar acts on the selection, refuses a signed entry and returns the focus", async ({ page }) => {
  const preview = await openDemo(page, "action-bar")
  const bar = page.getByRole("toolbar")
  const all = preview.getByRole("checkbox", { name: "Select every entry" })
  const box = (name: string) => preview.getByRole("checkbox", { name })

  await expect(bar).toBeHidden()
  await box("Night crossing").check()
  await box("Fog, stayed in").check()
  await expect(bar.getByRole("status")).toHaveText("2 selected")
  await bar.getByRole("button", { name: "Delete" }).click()
  await expect(preview.locator("output")).toContainText("is signed")
  await expect(box("Fog, stayed in")).toBeVisible()

  await page.keyboard.press("ArrowLeft")
  await expect(bar.getByRole("button", { name: "Archive" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(bar).toBeHidden()
  await expect(all).toBeFocused()

  await box("Fog, stayed in").check()
  await bar.getByRole("button", { name: "Delete" }).click()
  await expect(box("Fog, stayed in")).toHaveCount(0)
  await expect(preview.locator("output")).toHaveText("Deleted 1 entry.")
  await all.check()
  await expect(bar.getByRole("status")).toHaveText("3 selected")
  await bar.getByRole("button", { name: "Archive" }).click()
  await expect(preview.locator("output")).toHaveText("Archived 3 entries.")
  await expect(bar).toBeHidden()
})

test("clipboard copies, and says so when the browser refuses", async ({ context, page }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])

  const preview = await openDemo(page, "clipboard")
  const copy = preview.getByRole("button", { name: "Copy invite link" })
  const link = "https://example.com/crew/join/north-bay"

  await copy.click()
  await expect(preview.getByRole("status").first()).toHaveText("Copied.")
  await expect(preview.locator("output")).toHaveText("Copied once.")
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link)
  await expect(preview.getByRole("status").first())
    .toHaveText("", { timeout: 6000 })

  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("refused"))
  })
  await copy.click()
  await expect(preview.getByText("Your browser didn't allow the copy"))
    .toBeVisible()
  await expect(preview.locator("output")).toHaveText("Copied once.")
  await expect(preview.getByRole("textbox")).toBeFocused()
  expect(
    await page.evaluate(() => {
      const field = document.activeElement

      return field instanceof HTMLInputElement &&
        field.selectionEnd === field.value.length
    })
  ).toBe(true)
})

test("toast undoes an archive, and follows a report to its end", async ({ page }) => {
  const preview = await openDemo(page, "toast")
  const letters = preview.getByRole("list", { name: "Inbox" })

  await preview.getByRole("button", { name: "Archive Crew for Sunday" }).click()
  await expect(letters).not.toContainText("Crew for Sunday")
  await page.getByRole("button", { name: "Undo" }).click()
  await expect(letters.getByRole("listitem").nth(1))
    .toContainText("Crew for Sunday")
  await expect(preview.getByText("Archived “Crew for Sunday”")).toHaveCount(0)

  const send = preview.getByRole("button", { name: "Send report" })

  await send.click()
  await expect(preview.getByText("Sending the report…").first()).toBeVisible()
  await expect(preview.getByText("The report was sent").first()).toBeVisible()
  await expect(preview.getByText("Sending the report…")).toHaveCount(0)
  await send.click()
  await expect(preview.getByText("The report wasn't sent").first())
    .toBeVisible()
})

test("toast timers wait while the pointer or the focus is on them", async ({ page }) => {
  await page.clock.install()

  const preview = await openDemo(page, "toast")
  const close = page.getByRole("button", { name: "Close", exact: true })

  await preview.getByRole("button", { name: "Show info" }).click()
  await close.hover()
  await page.clock.runFor(8000)
  await expect(close).toBeVisible()
  await page.mouse.move(5, 5)
  await page.clock.runFor(8000)
  await expect(close).toHaveCount(0)

  await preview.getByRole("button", { name: "Show info" }).click()
  // As a keyboard gets there: F6 to the toasts, then Tab.
  await page.keyboard.press("F6")
  await page.keyboard.press("Tab")
  await page.clock.runFor(8000)
  await expect(close).toBeVisible()
  await close.press("Enter")
  await expect(close).toHaveCount(0)
})

test("floating-panel drags, resizes, and stays in the viewport", async ({ page }) => {
  const preview = await openDemo(page, "floating-panel")

  await preview.getByRole("button", { name: "Moss" }).click()

  const panel = page.getByRole("dialog", { name: "Edit Moss" })

  await expect(panel).toBeFocused()

  const start = await boxOf(panel)

  await page.mouse.move(start.x + 60, start.y + 20)
  await page.mouse.down()
  await page.mouse.move(start.x - 40, start.y - 80, { steps: 4 })
  await page.mouse.up()
  await expect.poll(async () => (await boxOf(panel)).x).toBe(start.x - 100)

  const moved = await boxOf(panel)

  // Escape in a drag puts it back, and leaves it open.
  await page.mouse.move(moved.x + 60, moved.y + 20)
  await page.mouse.down()
  await page.mouse.move(moved.x + 10, moved.y, { steps: 4 })
  await expect.poll(async () => (await boxOf(panel)).x).toBe(moved.x - 50)
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect.poll(async () => (await boxOf(panel)).x).toBe(moved.x)

  // The west edge moves, and stops at the smallest width with the east edge still.
  await page.mouse.move(moved.x, moved.y + 100)
  await page.mouse.down()
  await page.mouse.move(moved.x + 600, moved.y + 100, { steps: 4 })
  await page.mouse.up()
  await expect.poll(async () => (await boxOf(panel)).width).toBe(240)

  const narrow = await boxOf(panel)

  expect(narrow.x + narrow.width).toBe(moved.x + moved.width)

  await page.mouse.move(narrow.x + 60, narrow.y + 20)
  await page.mouse.down()
  await page.mouse.move(-500, -500, { steps: 4 })
  await page.mouse.up()
  await expect.poll(async () => (await boxOf(panel)).x).toBe(8)
  expect((await boxOf(panel)).y).toBe(8)

  await page.setViewportSize({ width: 390, height: 500 })
  await expect.poll(async () => {
    const { width, x } = await boxOf(panel)

    return x + width
  }).toBeLessThanOrEqual(382)

  // A scrollbar takes 15px, and a resize keeps the panel off it.
  const edge = await boxOf(panel)

  await page.mouse.move(edge.x + 60, edge.y + 20)
  await page.mouse.down()
  await page.mouse.move(900, edge.y + 20, { steps: 4 })
  await page.mouse.up()
  await page.evaluate(() => {
    Object.defineProperty(document.documentElement, "clientWidth", {
      configurable: true,
      get: () => window.innerWidth - 15
    })
  })
  await page.setViewportSize({ width: 380, height: 500 })
  await expect.poll(async () => {
    const { width, x } = await boxOf(panel)

    return x + width
  }).toBeLessThanOrEqual(380 - 15 - 8)

  // A second finger on the title bar doesn't take the drag over.
  const held = await boxOf(panel)

  await page.mouse.move(held.x + 60, held.y + 20)
  await page.mouse.down()
  await page.mouse.move(held.x + 60, held.y + 50, { steps: 4 })
  await panel.getByRole("heading").dispatchEvent("pointerdown", {
    pointerId: 7,
    button: 0,
    clientX: 0,
    clientY: 0
  })
  await page.mouse.move(held.x + 60, held.y + 60, { steps: 4 })
  await page.mouse.up()
  await expect.poll(async () => (await boxOf(panel)).y).toBe(held.y + 40)

  // Minimized, its bar goes all the way down. Restored, all of it shows.
  await panel.getByRole("button", { name: "Minimize" }).click()

  const bar = await boxOf(panel)

  expect(bar.height).toBe(42)
  await page.mouse.move(bar.x + 60, bar.y + 20)
  await page.mouse.down()
  await page.mouse.move(bar.x + 60, 900, { steps: 4 })
  await page.mouse.up()
  await expect.poll(async () => (await boxOf(panel)).y).toBe(500 - 42 - 8)
  await panel.getByRole("button", { name: "Restore" }).click()
  await expect.poll(async () => {
    const { height, y } = await boxOf(panel)

    return y + height
  }).toBeLessThanOrEqual(492)
})

test("floating-panel works from the keyboard and lets the page work", async ({ page }) => {
  const preview = await openDemo(page, "floating-panel")
  const moss = preview.getByRole("button", { name: "Moss" })

  await moss.click()

  const panel = page.getByRole("dialog")
  const start = await boxOf(panel)

  await page.keyboard.press("ArrowLeft")
  await page.keyboard.press("Shift+ArrowUp")
  await expect.poll(async () => (await boxOf(panel)).x).toBe(start.x - 1)
  expect((await boxOf(panel)).y).toBe(start.y - 10)
  await page.keyboard.press("Alt+Shift+ArrowLeft")
  await expect.poll(async () => (await boxOf(panel)).width)
    .toBe(start.width - 10)
  await expect(panel.getByRole("status")).toHaveText(/^\d+ by \d+$/u)

  // The arrows belong to the control that has the focus.
  const hue = panel.getByRole("slider")

  await hue.focus()
  await page.keyboard.press("ArrowRight")
  await expect(panel.getByText("Hue 146")).toBeVisible()
  expect((await boxOf(panel)).x).toBe(start.x - 1)

  await panel.getByRole("button", { name: "Minimize" }).click()
  await expect(hue).toBeHidden()
  await panel.getByRole("button", { name: "Restore" }).click()
  await expect(hue).toBeVisible()
  await panel.getByRole("button", { name: "Maximize" }).click()
  await expect.poll(async () => (await boxOf(panel)).x).toBe(8)
  await panel.getByRole("button", { name: "Restore" }).click()
  await expect.poll(async () => (await boxOf(panel)).x).toBe(start.x - 1)

  await preview.getByRole("button", { name: "Brick" }).click()
  await panel.getByLabel("Name").fill("Rust")
  await expect(preview.getByRole("button", { name: "Rust" })).toBeVisible()

  // A menu in the panel takes its own Escape, as this listener does.
  await panel.getByLabel("Name").evaluate((field) => {
    field.addEventListener("keydown", (event) => event.preventDefault(), {
      once: true
    })
  })
  await panel.getByLabel("Name").press("Escape")
  await expect(panel).toBeVisible()

  const name = panel.getByLabel("Name")

  // Safari's Escape that cancels a composition.
  await name.dispatchEvent("keydown", { key: "Escape", keyCode: 229 })
  await expect(panel).toBeVisible()

  // An open combobox closes its list on the document, after the panel.

  await name.evaluate((field) => {
    field.setAttribute("role", "combobox")
    field.setAttribute("aria-expanded", "true")
    document.addEventListener("keydown", (event) => event.preventDefault(), {
      once: true
    })
  })
  await name.press("Escape")
  await expect(panel).toBeVisible()

  // A field that is always expanded, as Command's is, leaves it to the panel.
  await name.press("Escape")
  await expect(panel).toBeHidden()
  await moss.click()

  // It comes back where it was, and hands the focus back when it goes.
  await panel.getByRole("button", { name: "Close" }).click()
  await expect(panel).toBeHidden()
  await moss.click()
  await expect.poll(async () => (await boxOf(panel)).x).toBe(start.x - 1)
  await page.keyboard.press("Escape")
  await expect(panel).toBeHidden()
  await expect(moss).toBeFocused()
})

test("tour waits for its action, scrolls to the last step and ends", async ({ page }) => {
  const preview = await openDemo(page, "tour")
  const start = preview.getByRole("button", { name: "Start the tour" })
  const card = page.getByRole("dialog")

  await start.click()
  await expect(card).toContainText("1 of 4")
  await expect(card).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(card).toContainText("2 of 4")
  await page.keyboard.press("ArrowLeft")
  await expect(card).toContainText("1 of 4")
  await card.getByRole("button", { name: "Next" }).click()
  await card.getByRole("button", { name: "Next" }).click()

  // This one can't be skipped.
  await expect(card).toContainText("Press Add entry")
  await expect(card.getByRole("button", { name: "Next" })).toHaveCount(0)
  await expect(card).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(card).toContainText("3 of 4")
  await preview.getByRole("button", { name: "Add entry" }).click()
  await expect(card).toContainText("4 of 4")
  await expect(card).toBeFocused()
  await expect(preview.getByText("Back on the mooring")).toBeInViewport({
    ratio: 0.9
  })
  await card.getByRole("button", { name: "Done" }).click()
  await expect(card).toHaveCount(0)
  await expect(preview.locator("output")).toHaveText("You've seen it all.")
  await expect(start).toBeFocused()

  await start.click()
  await page.keyboard.press("Escape")
  await expect(card).toHaveCount(0)
  await expect(preview.locator("output")).toHaveText("You left the tour early.")
  await expect(start).toBeFocused()
})

test("bottom-navigation reads its alerts and keeps Profile shut", async ({ page }) => {
  const preview = await openDemo(page, "bottom-navigation")
  const home = preview.getByRole("tab", { name: "Home" })
  const profile = preview.getByRole("tab", { name: "Profile" })

  await preview.getByRole("tab", { name: "Alerts, 3 unread" }).click()
  await expect(preview.getByRole("tab", { name: "Alerts", exact: true }))
    .toHaveAttribute("aria-selected", "true")
  await expect(profile).toHaveAttribute("aria-disabled", "true")
  await home.click()
  await preview.getByRole("button", { name: /Sign in/u }).click()
  await profile.click()
  await expect(preview.getByText("Four trips this month.")).toBeVisible()
  await profile.press("ArrowRight")
  await expect(home).toBeFocused()
})

test("dock grows near the pointer and refuses a fourth app", async ({ page }) => {
  const preview = await openDemo(page, "dock")
  const app = (name: string) => preview.getByRole("button", { name })
  const note = preview.locator("output")
  const files = await boxOf(app("Files"))

  expect(files.width).toBe(48)
  await app("Files").hover()
  await expect.poll(async () => (await boxOf(app("Files"))).width)
    .toBeGreaterThan(70)
  expect((await boxOf(app("Calendar"))).width).toBeLessThan(50)

  await app("Messages").click()
  await app("Photos").click()
  await app("Maps").click()
  await expect(note).toHaveText("3 apps are open. Close one to open Maps.")
  await expect(app("Maps")).toHaveAttribute("aria-pressed", "false")
  await app("Files").click()
  await expect(note).toHaveText("Closed Files.")
  await page.keyboard.press("ArrowRight")
  await expect(app("Messages")).toBeFocused()

  await page.mouse.move(5, 5)
  await expect.poll(async () => (await boxOf(app("Files"))).width).toBe(48)

  // No room to grow on a phone's width.
  await page.setViewportSize({ width: 390, height: 844 })
  await app("Photos").hover()
  await expect(preview.getByText("Photos", { exact: true }))
    .toHaveCSS("opacity", "1")
  expect((await boxOf(app("Photos"))).width).toBe(48)
})

for (const name of ["menu-dock", "limelight-nav"]) {
  test(`${name} marks the chosen item and moves with the arrows`, async ({ page }) => {
    const preview = await openDemo(page, name)
    const nav = preview.getByRole("navigation", { name: "Main" })
    const items = nav.getByRole("button")
    const marker = nav.locator("li[role=presentation]")

    await items.nth(3).click()
    await expect(items.nth(3)).toHaveAttribute("aria-current", "true")
    await expect(nav.locator("[aria-current]")).toHaveCount(1)
    await expect.poll(async () =>
      Math.abs(
        (await boxOf(marker)).x - (await boxOf(items.nth(3))).x
      )
    ).toBeLessThan(1)

    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("ArrowRight")
    await expect(items.nth(0)).toBeFocused()
    await page.keyboard.press("ArrowLeft")
    await expect(items.nth(4)).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(items.nth(4)).toHaveAttribute("aria-current", "true")
  })
}
