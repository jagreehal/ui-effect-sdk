// The gallery's inputs, selection controls and buttons: every control, and
// every rule of `update`.
import { expect, openDemo, test } from "./fixtures.ts"

const png = (name: string, bytes = 2048) => ({
  name,
  mimeType: "image/png",
  buffer: Buffer.alloc(bytes)
})

test("Select: chooses, refuses a full slot and skips a closed one", async ({ page }) => {
  const demo = await openDemo(page, "select")
  const trigger = demo.getByRole("combobox", { name: "Delivery slot" })

  await trigger.click()
  await page.getByRole("option", { name: "Tuesday morning" }).click()
  await expect(trigger).toHaveText("Tuesday morning")
  await expect(demo.getByText("Booked: Tuesday morning.")).toBeVisible()

  await trigger.click()
  await expect(page.getByRole("option", { name: "Sunday" })).toBeDisabled()
  await page.getByRole("option", { name: "Monday evening" }).click()
  await expect(demo.getByText("Monday evening just filled up")).toBeVisible()
  await expect(trigger).toHaveAttribute("aria-invalid", "true")
  await expect(trigger).toHaveText("Tuesday morning")

  await trigger.press("ArrowDown")
  await page.keyboard.press("Home")
  await page.keyboard.press("Enter")
  await expect(trigger).toHaveText("Monday morning")
  await expect(demo.getByText("just filled up")).toBeHidden()
  await expect(trigger).toBeFocused()
})

test("Checkbox: toppings wait for the terms, and the parent ticks them all", async ({ page }) => {
  const demo = await openDemo(page, "checkbox")
  const box = (name: string) => demo.getByRole("checkbox", { name })

  await box("Peppers").click()
  await expect(demo.getByText("Accept the terms first")).toBeVisible()
  await expect(box("Peppers")).not.toBeChecked()

  await demo.getByText("Accept the terms", { exact: true }).click()
  await expect(box("Accept the terms")).toBeChecked()
  await box("Peppers").press("Space")
  await expect(box("Peppers")).toBeChecked()
  await expect(demo.getByText("2 of 3 toppings.")).toBeVisible()

  await box("Every topping").click()
  await expect(box("Mushrooms")).toBeChecked()
  await expect(box("Every topping")).toBeChecked()
  await box("Every topping").click()
  await expect(box("Olives")).not.toBeChecked()
  await expect(demo.getByText("0 of 3 toppings.")).toBeVisible()
})

test("Switch: flight mode ends sharing and refuses it", async ({ page }) => {
  const demo = await openDemo(page, "switch")
  const flight = demo.getByRole("switch", { name: "Flight mode" })
  const hotspot = demo.getByRole("switch", { name: "Hotspot" })

  await demo.getByText("Flight mode", { exact: true }).click()
  await expect(flight).toBeChecked()
  await expect(hotspot).not.toBeChecked()

  await hotspot.click()
  await expect(demo.getByText("Turn flight mode off first.")).toBeVisible()
  await expect(hotspot).not.toBeChecked()

  await flight.press("Space")
  await expect(flight).not.toBeChecked()
  await hotspot.click()
  await expect(hotspot).toBeChecked()
})

test("Field: a taken or untidy name is refused, and the rest is summed up", async ({ page }) => {
  const demo = await openDemo(page, "field")
  const name = demo.getByRole("textbox", { name: "Name" })

  await name.fill("atlas")
  await expect(demo.getByText("atlas is taken. Try atlas-2.")).toBeVisible()
  await expect(name).toHaveAttribute("aria-invalid", "true")
  await expect(name).toHaveAccessibleDescription(/atlas is taken\. Try/)

  await name.fill("My App")
  await expect(demo.getByText("Use small letters")).toBeVisible()

  await name.fill("atlas-2")
  await expect(name).not.toHaveAttribute("aria-invalid", "true")
  await demo.getByRole("combobox", { name: "Region" }).click()
  await page.getByRole("option", { name: "Osaka" }).click()
  await demo.getByText("Daily backups").click()
  await expect(demo.getByText("atlas-2 in Osaka, no backups.")).toBeVisible()
})

test("Input: tidies as you type and refuses a 13th character", async ({ page }) => {
  const demo = await openDemo(page, "input")
  const handle = demo.getByRole("textbox", { name: "Handle" })

  await handle.pressSequentially("!")
  await expect(demo.getByRole("status").first())
    .toHaveText("No handle yet. Tidied to small letters and digits.")
  await handle.pressSequentially("Night Owl")
  await expect(handle).toHaveValue("nightowl")
  await expect(demo.getByText("You are @nightowl.")).toBeVisible()

  await handle.pressSequentially("12345")
  await expect(handle).toHaveValue("nightowl1234")
  await expect(demo.getByText("12 characters is the most.")).toBeVisible()
  await expect(demo.getByRole("textbox", { name: "Workspace" })).toBeDisabled()
})

test("Input Group: filters, clears, focuses from an icon, and refuses to send", async ({ page }) => {
  const demo = await openDemo(page, "input-group")
  const search = demo.getByRole("textbox", { name: "Search birds" })
  const note = demo.getByRole("textbox", { name: "Sighting" })
  const send = demo.getByRole("button", { name: "Send" })

  await demo.getByText("6 found").click()
  await expect(search).toBeFocused()
  await page.keyboard.type("lin")
  await expect(demo.getByText("1 found")).toBeVisible()
  await expect(demo.getByText("Dunlin", { exact: true })).toBeVisible()
  await demo.getByRole("button", { name: "Clear search" }).click()
  await expect(search).toHaveValue("")

  await send.click()
  await expect(demo.getByText("Write a sighting first.")).toBeVisible()
  await note.fill("x".repeat(43))
  await send.click()
  await expect(demo.getByText("3 over the limit, so not sent.")).toBeVisible()
  await expect(note).toHaveValue("x".repeat(43))
  // The counter counts what would be sent.
  await note.fill(`${"x".repeat(40)} `)
  await expect(demo.getByText("0 left")).toBeVisible()
  await expect(note).not.toHaveAttribute("aria-invalid", "true")
  await note.fill("Two curlews")
  await send.click()
  await expect(demo.getByText("Sent: Two curlews")).toBeVisible()
  await expect(note).toHaveValue("")
})

test("Label: ticks its checkbox and focuses its field", async ({ page }) => {
  const demo = await openDemo(page, "label")
  const note = demo.getByRole("textbox", { name: "Gift note" })

  await expect(note).toBeDisabled()
  await demo.getByText("This is a gift").click()
  await expect(note).toBeEnabled()
  await demo.getByText("Gift note").click()
  await expect(note).toBeFocused()
  await page.keyboard.type("Well done")
  await expect(demo.getByText("Wrapped, with “Well done”.")).toBeVisible()
})

test("Textarea: refuses a short report, grows and sends", async ({ page }) => {
  const demo = await openDemo(page, "textarea")
  const report = demo.getByRole("textbox", { name: "What went wrong?" })
  const send = demo.getByRole("button", { name: "Send report" })
  const height = async () => (await report.boundingBox())?.height ?? 0

  await report.fill("Broken")
  await send.click()
  await expect(demo.getByText("Say a little more")).toBeVisible()
  await expect(report).toHaveValue("Broken")

  const before = await height()

  await report.fill("The map\nstopped\nloading\nwhen I\nzoomed out")
  await expect(demo.getByText("Say a little more")).toBeHidden()
  expect(await height()).toBeGreaterThan(before)
  await send.click()
  await expect(demo.getByText("Sent. Thank you.")).toBeVisible()
  await expect(report).toHaveValue("")
})

test("Button: every variant, one upload at a time, nothing to delete", async ({ page }) => {
  const demo = await openDemo(page, "button")
  const remove = demo.getByRole("button", { name: "Delete the last file" })

  for (
    const name of [
      "Default",
      "Outline",
      "Secondary",
      "Ghost",
      "Destructive",
      "Link"
    ]
  ) {
    await demo.getByRole("button", { name }).click()
    await expect(demo.getByText(`Pressed ${name.toLowerCase()}.`))
      .toBeVisible()
  }

  await remove.click()
  await expect(demo.getByText("There's nothing to delete.")).toBeVisible()
  await demo.getByRole("button", { name: "Upload" }).click()
  await demo.getByRole("button", { name: "Uploading" }).click()
  await expect(demo.getByText("Already uploading.")).toBeVisible()
  await expect(demo.getByText("Uploaded file 1.")).toBeVisible()
  await remove.click()
  await expect(demo.getByText("Deleted file 1.")).toBeVisible()
})

test("Button Group: moves, refuses the same place, and goes back", async ({ page }) => {
  const demo = await openDemo(page, "button-group")
  const back = demo.getByRole("button", { name: "Move back" })

  await back.click()
  await expect(demo.getByText("Nothing to undo.")).toBeVisible()
  await demo.getByRole("button", { name: "Archive" }).click()
  await demo.getByRole("button", { name: "Report" }).click()
  await expect(demo.getByText("The letter is in Spam.")).toBeVisible()
  await demo.getByRole("button", { name: "Snooze" }).click()
  await demo.getByRole("button", { name: "More places" }).click()
  await page.getByRole("menuitem", { name: "Move to Travel" }).click()
  await expect(demo.getByText("The letter is in Travel.")).toBeVisible()
  await demo.getByRole("button", { name: "More places" }).click()
  await page.getByRole("menuitem", { name: "Move to Travel" }).click()
  await expect(demo.getByText("It's already there.")).toBeVisible()
  await back.click()
  await expect(demo.getByText("The letter is in Snoozed.")).toBeVisible()
})

test("Native Select: blocked work can't be done", async ({ page }) => {
  const demo = await openDemo(page, "native-select")
  const status = demo.getByRole("combobox", { name: "Task status" })

  await status.selectOption("Blocked")
  await expect(demo.getByText("Now Blocked.")).toBeVisible()
  await status.selectOption("Done")
  await expect(demo.getByText("Blocked work can't be done.")).toBeVisible()
  await expect(status).toHaveValue("Blocked")
  await status.selectOption("In progress")
  await status.selectOption("Done")
  await expect(status).toHaveValue("Done")
})

test("Radio Group: a card chooses, and a plan too small is refused", async ({ page }) => {
  const demo = await openDemo(page, "radio-group")
  const radio = (name: string) => demo.getByRole("radio", { name })

  await demo.getByText("Just you").click()
  await expect(demo.getByText("Solo holds 1, and you have 4 members."))
    .toBeVisible()
  await expect(radio("Team")).toBeChecked()
  await demo.getByText("Up to 50 people").click()
  await expect(radio("Studio")).toBeChecked()

  await radio("Studio").press("ArrowUp")
  await expect(radio("Team")).toBeChecked()
  await demo.getByText("Yearly").click()
  await expect(radio("Yearly")).toBeChecked()
  await expect(demo.getByText("Billed yearly.")).toBeVisible()
})

test("Toggle: keeps two and refuses a third", async ({ page }) => {
  const demo = await openDemo(page, "toggle")
  const toggle = (name: string) => demo.getByRole("button", { name })

  await toggle("Lentil soup").click()
  await toggle("Plum tart").press("Space")
  await expect(toggle("Plum tart")).toHaveAttribute("aria-pressed", "true")
  await toggle("Rye bread").click()
  await expect(demo.getByText("You keep 2 already.")).toBeVisible()
  await expect(toggle("Rye bread")).toHaveAttribute("aria-pressed", "false")
  await toggle("Lentil soup").click()
  await toggle("Rye bread").click()
  await expect(toggle("Rye bread")).toHaveAttribute("aria-pressed", "true")
})

test("Toggle Group: underline and strikethrough don't mix", async ({ page }) => {
  const demo = await openDemo(page, "toggle-group")
  const line = demo.getByText("The ferry leaves at dusk.")
  const style = demo.getByLabel("Style")

  await style.getByLabel("Italic").click()
  await expect(line).toHaveCSS("font-style", "italic")
  await style.getByLabel("Underline").click()
  await expect(line).toHaveCSS("text-decoration-line", "underline")
  await page.keyboard.press("ArrowRight")
  await expect(style.getByLabel("Strikethrough")).toBeFocused()
  await page.keyboard.press("Space")
  await expect(line).toHaveCSS("text-decoration-line", "line-through")
  await expect(demo.getByText("so one gave way")).toBeVisible()

  const right = demo.getByLabel("Alignment").getByLabel("Right")

  await right.click()
  await expect(line).toHaveCSS("text-align", "right")
  await right.click()
  await expect(line).toHaveCSS("text-align", "right")
})

test("Segment Group: slides to the choice and refuses the calendar", async ({ page }) => {
  const demo = await openDemo(page, "segment-group")
  const view = demo.getByRole("radiogroup", { name: "View" })
  const grid = view.getByRole("radio", { name: "Grid" })

  await grid.click()
  await expect(demo.getByText("3 trips as a grid.")).toBeVisible()
  await expect.poll(async () => {
    const pill = await view.locator("ui-segmented-control-indicator")
      .boundingBox()

    return Math.round((pill?.x ?? 0) - ((await grid.boundingBox())?.x ?? 1))
  }).toBe(0)

  await grid.press("ArrowRight")
  await expect(demo.getByText("so this stays a grid.")).toBeVisible()
  await expect(grid).toBeChecked()

  await demo.getByRole("radio", { name: "Oldest" }).click()
  await expect(demo.getByRole("listitem").first()).toContainText("Island hop")
})

test("Rating: refuses to send without a score, takes halves, then locks", async ({ page }) => {
  const demo = await openDemo(page, "rating")
  const rating = demo.getByRole("radiogroup", { name: "How was yours?" })
  const send = demo.getByRole("button", { name: "Send" })

  await send.click()
  await expect(demo.getByText("Pick a star first.")).toBeVisible()
  await rating.getByRole("radio", { name: "4 stars" }).click()
  await expect(demo.getByText("4 of 5.")).toBeVisible()
  await page.keyboard.press("ArrowLeft")
  await expect(demo.getByText("3.5 of 5.")).toBeVisible()
  await send.click()
  await expect(demo.getByText("Thanks for the 3.5.")).toBeVisible()
  await expect(rating).toBeHidden()
  await expect(demo.getByRole("button", { name: "Sent" })).toBeDisabled()

  // A script skips `read-only`, so `update` keeps the sent score.
  await demo.locator("ui-rating[aria-labelledby]").evaluate((element) => {
    element.dispatchEvent(
      new CustomEvent("valuechange", {
        detail: { value: 1, reason: "script", source: "script" },
        cancelable: true
      })
    )
  })
  await expect(demo.getByText("Thanks for the 3.5. A sent score stays."))
    .toBeVisible()
})

test("Number Input: buttons, keys and typing stop at what's left", async ({ page }) => {
  const demo = await openDemo(page, "number-input")
  const count = demo.getByRole("textbox", { name: "Candles" })
  const less = demo.getByRole("button", { name: "Decrease" })

  await expect(less).toBeDisabled()
  await demo.getByRole("button", { name: "Increase" }).click()
  await expect(count).toHaveValue("2")
  await expect(demo.getByText("€24 in all.")).toBeVisible()
  await less.click()
  await expect(count).toHaveValue("1")
  await count.press("PageUp")
  await expect(count).toHaveValue("6")
  await expect(demo.getByText("Only 6 left")).toBeVisible()
  await count.press("ArrowDown")
  await expect(demo.getByText("€60 in all.")).toBeVisible()
  await count.fill("")
  await expect(demo.getByText("How many?")).toBeVisible()
})

test("Password Input: shows, counts what's missing, and never prints it", async ({ page }) => {
  const demo = await openDemo(page, "password-input")
  const password = demo.getByLabel("New password")
  const eye = demo.getByRole("button", { name: "Show password" })

  await password.fill("harbour")
  await password.press("Enter")
  await expect(demo.getByText("Not saved: 3 to go.")).toBeVisible()
  await expect(password).toHaveValue("harbour")

  await password.fill("Harbour42")
  await expect(password).toHaveAttribute("type", "password")
  await eye.click()
  await expect(password).toHaveAttribute("type", "text")
  await expect(eye).toHaveAttribute("aria-pressed", "true")
  await expect(demo).not.toContainText("Harbour42")

  await demo.getByRole("button", { name: "Save password" }).click()
  await expect(demo.getByText("Password changed.")).toBeVisible()
  await expect(password).toHaveValue("")
  await expect(password).toHaveAttribute("type", "password")
})

test("Input OTP: refuses letters and a wrong code, then opens", async ({ page }) => {
  const demo = await openDemo(page, "input-otp")
  const code = demo.getByRole("textbox", { name: "Door code" })

  await page.emulateMedia({ reducedMotion: "reduce" })
  await code.focus()

  // The drawn caret holds still under reduced motion.
  await expect.poll(() =>
    demo.locator("[data-fake-caret]").evaluate((el) =>
      getComputedStyle(el, "::after").animationName
    )
  ).toBe("none")
  await page.keyboard.type("12ab3456")
  await expect(code).toHaveValue("123456")
  await expect(demo.getByText("Wrong code. Tries left: 2.")).toBeVisible()
  await code.press("Backspace")
  await expect(demo.getByText("Wrong code.")).toBeHidden()

  await code.fill("246810")
  await expect(demo.getByText("The door is open.")).toBeVisible()
  await expect(code).toBeDisabled()
})

test("Input OTP: locks after three wrong codes", async ({ page }) => {
  const demo = await openDemo(page, "input-otp")
  const code = demo.getByRole("textbox", { name: "Door code" })

  await code.fill("111111")
  await expect(demo.getByText("Tries left: 2.")).toBeVisible()
  await code.fill("222222")
  await expect(demo.getByText("Tries left: 1.")).toBeVisible()
  await code.fill("333333")
  await expect(demo.getByText("Locked after 3 wrong codes.")).toBeVisible()
  await expect(code).toHaveJSProperty("readOnly", true)

  // A script skips `readOnly`, so `update` holds the lock.
  await code.evaluate((input: HTMLInputElement) => {
    input.value = "246810"
    input.dispatchEvent(new Event("input", { bubbles: true }))
  })
  await expect(code).toHaveValue("333333")
  await expect(demo.getByText("Locked after 3 wrong codes.")).toBeVisible()
  await expect(demo.getByText("The door is open.")).toBeHidden()
})

test("File Upload: takes files, and says why it refused type, size and count", async ({ page }) => {
  const demo = await openDemo(page, "file-upload")

  const files = demo.getByRole("list", { name: "Receipts" }).getByRole(
    "listitem"
  )

  const add = async (picked: ReadonlyArray<ReturnType<typeof png>>) => {
    const chooser = page.waitForEvent("filechooser")

    await demo.getByRole("button", { name: "Browse files" }).click()

    const picker = await chooser

    await picker.setFiles([...picked])
  }

  await add([
    png("lunch.png"),
    { ...png("notes.txt"), mimeType: "text/plain" },
    png("poster.png", 1024 * 1024 + 1)
  ])
  await expect(files).toHaveText([/lunch\.png/])
  await expect(demo.getByText("notes.txt isn't a PNG, JPG or PDF."))
    .toBeVisible()
  await expect(demo.getByText("poster.png is over 1 MB.")).toBeVisible()

  await add([png("taxi.png"), png("hotel.png"), png("museum.png")])
  await expect(files).toHaveCount(3)
  await expect(demo.getByText("museum.png would make more than 3."))
    .toBeVisible()
  await expect(demo.getByText("notes.txt isn't")).toBeHidden()

  await demo.getByRole("button", { name: "Remove taxi.png" }).click()
  await expect(files).toHaveText([/lunch\.png/, /hotel\.png/])
  await expect(demo.getByText("2 of 3 added.")).toBeVisible()

  // A byte under 1 MB rounds up to a whole one, not to "1024 KB".
  await add([png("map.png", 1024 * 1024 - 1)])
  await expect(files.last()).toContainText("1.0 MB")
})

test("Autocomplete: suggests, takes any text, and refuses a repeat or a fourth", async ({ page }) => {
  const demo = await openDemo(page, "autocomplete")
  const herb = demo.getByRole("combobox", { name: "Herb" })
  const plant = demo.getByRole("button", { name: "Plant" })

  await plant.click()
  await expect(demo.getByText("Name a herb first.")).toBeVisible()
  await herb.pressSequentially("ch")
  await expect(page.getByRole("option")).toHaveText(["Chervil", "Chives"])
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(herb).toHaveValue("Chervil")
  await plant.click()
  await expect(demo.getByText("Planted: Chervil.")).toBeVisible()

  await herb.pressSequentially("Chervil")
  await page.keyboard.press("Escape")
  await plant.click()
  await expect(demo.getByText("Chervil is planted already.")).toBeVisible()
  await herb.fill("chervil")
  await page.keyboard.press("Escape")
  await plant.click()
  await expect(demo.getByText("chervil is planted already.")).toBeVisible()

  await herb.fill("Shiso")
  await expect(page.getByText("Not one we know.", { exact: true }))
    .toBeVisible()
  await page.keyboard.press("Enter")
  await expect(demo.getByText("Shiso is new to us.")).toBeVisible()
  await herb.fill("Mint")
  await page.keyboard.press("Enter")
  await herb.fill("Sage")
  await page.keyboard.press("Enter")
  await expect(demo.getByText("The box is full, so no room for Sage."))
    .toBeVisible()
  await expect(demo.getByText("Planted: Chervil, Shiso, Mint.")).toBeVisible()
})

test("Combobox: filters, and refuses the author and a third reviewer", async ({ page }) => {
  const demo = await openDemo(page, "combobox")
  const author = demo.getByRole("combobox", { name: "Author" })
  const reviewers = demo.getByRole("combobox", { name: "Reviewers" })

  // One list may still be fading out when the other opens.
  const option = (list: string, name: string) =>
    page.getByRole("listbox", { name: list }).getByRole("option", { name })

  await author.click()
  await author.pressSequentially("zz")
  await expect(page.getByText("Nobody by that name.", { exact: true }))
    .toBeVisible()
  await author.fill("bra")
  await expect(page.getByRole("option")).toHaveCount(1)
  await option("Author", "Bram Visser").click()
  await expect(author).toHaveValue("Bram Visser")

  await reviewers.click()
  await reviewers.press("ArrowDown")
  await option("Reviewers", "Bram Visser").click()
  await expect(demo.getByText("Bram Visser wrote it.")).toBeVisible()
  await option("Reviewers", "Chiyo Tanabe").click()
  await expect(demo.getByRole("button", { name: "Remove Chiyo Tanabe" }))
    .toBeVisible()
  await expect(demo.getByText("wrote it")).toBeHidden()
  await option("Reviewers", "Dario Conti").click()
  await expect(demo.getByText("2 reviewers are plenty.")).toBeVisible()
  await expect(demo.getByRole("button", { name: "Remove Dario Conti" }))
    .toHaveCount(0)
  await page.keyboard.press("Escape")

  await demo.getByRole("button", { name: "Remove Elin Berg" }).click()
  await expect(demo.getByText("1 of 2, and never the author.")).toBeVisible()
  await reviewers.focus()
  await page.keyboard.press("Backspace")
  await expect(demo.getByText("0 of 2, and never the author.")).toBeVisible()

  await demo.getByRole("button", { name: "Show options" }).click()
  await option("Author", "Elin Berg").click()
  await expect(author).toHaveValue("Elin Berg")
})

test("Listbox: keeps one stop, takes three and refuses a fourth", async ({ page }) => {
  const demo = await openDemo(page, "listbox")
  const place = (name: string) => demo.getByRole("option", { name })

  await place("Porto").click()
  await expect(demo.getByText("A trip needs a stop")).toBeVisible()
  await expect(place("Porto")).toHaveAttribute("aria-selected", "true")
  await place("Porto").press("ArrowDown")
  await page.keyboard.press("Space")
  await expect(demo.getByText("Porto, Split.")).toBeVisible()
  await place("Graz").click()
  await place("Toledo").click()
  await expect(demo.getByText("3 stops is the most.")).toBeVisible()
  await expect(place("Toledo")).toHaveAttribute("aria-selected", "false")
})

test("Color Picker: the shown value follows the field, a preset and the area", async ({ page }) => {
  const demo = await openDemo(page, "color-picker")
  const field = demo.getByRole("textbox", { name: "Color" })

  const preset = demo.locator(
    "ui-color-picker-swatch-item[value='#22c55e'] button"
  )

  await field.fill("rgb(255 0 0)")
  await field.press("Enter")
  await expect(field).toHaveValue("#ff0000")

  await preset.click()
  await expect(field).toHaveValue("#22c55e")

  const area = demo.locator("ui-color-picker-area")
  await area.scrollIntoViewIfNeeded()
  const box = await area.boundingBox()

  if (box === null) {
    throw new Error("The area isn't on screen.")
  }

  // The top left corner is white, and the bottom edge is black.
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x - 5, box.y - 5, { steps: 4 })
  await expect(field).toHaveValue("#ffffff")
  await page.mouse.move(box.x + box.width / 2, box.y + box.height + 5, {
    steps: 4
  })
  await page.mouse.up()
  await expect(field).toHaveValue("#000000")
})
