import type { Page } from "@playwright/test"
import { readFile } from "node:fs/promises"
import { signatureToSvg } from "../registry/new-york/ui/signature-pad.ts"
import { expect, openDemo, test } from "./fixtures.ts"

/** Presses the mouse at one part of a box, from 0 to 1, and lets go at another. */
const drag = async (
  page: Page,
  box: { x: number; y: number; width: number; height: number } | null,
  [from, to]: readonly [
    from: readonly [number, number],
    to: readonly [number, number]
  ]
) => {
  const { height, width, x, y } = box ?? { x: 0, y: 0, width: 0, height: 0 }

  await page.mouse.move(x + from[0] * width, y + from[1] * height)
  await page.mouse.down()
  await page.mouse.move(x + to[0] * width, y + to[1] * height, { steps: 6 })
  await page.mouse.up()
}

test("angle-slider turns by key and pointer, and wraps", async ({ page }) => {
  const preview = await openDemo(page, "angle-slider")

  const gradient = preview.getByRole("slider", { name: "Gradient angle" })

  await gradient.press("ArrowRight")
  await expect(gradient).toHaveAttribute("aria-valuenow", "46")
  await gradient.press("PageUp")
  await expect(gradient).toHaveAttribute("aria-valuenow", "56")
  await gradient.press("Home")
  await expect(gradient).toHaveAttribute("aria-valuenow", "0")
  await gradient.press("ArrowLeft")
  await expect(gradient).toHaveAttribute("aria-valuenow", "359")

  // Straight down from the middle is 180 degrees.
  await drag(page, await gradient.boundingBox(), [[0.9, 0.5], [0.5, 0.9]])
  await expect(gradient).toHaveAttribute("aria-valuenow", "180")

  // A second finger neither ends the first one's drag nor takes it over.
  await page.mouse.down()
  await gradient.dispatchEvent("pointerdown", { pointerId: 7, button: 0 })
  await gradient.dispatchEvent("pointerup", { pointerId: 7 })
  await expect(gradient).toHaveAttribute("data-dragging", "")
  await page.mouse.up()
  await expect(gradient).not.toHaveAttribute("data-dragging", "")
})

test("angle-slider's update refuses panels that face north", async ({ page }) => {
  const preview = await openDemo(page, "angle-slider")

  const panels = preview.getByRole("slider", { name: "Solar panel heading" })

  await panels.press("ArrowRight")
  await expect(panels).toHaveAttribute("aria-valuenow", "195")
  await panels.press("Home")
  await expect(preview.getByRole("status")).toContainText("gets no sun")
  await expect(panels).toHaveAttribute("aria-valuenow", "195")
})

test("circular-slider moves, and update stops the volume", async ({ page }) => {
  const preview = await openDemo(page, "circular-slider")

  const volume = preview.getByRole("slider", { name: "Volume" })

  const heating = preview.getByRole("slider", { name: "Heating" })

  await heating.press("ArrowUp")
  await expect(heating).toHaveAttribute("aria-valuenow", "150")
  await expect(preview.getByRole("status")).toContainText("Heating is set to")

  await drag(page, await volume.boundingBox(), [[0.9, 0.5], [0.5, 0.95]])
  await expect(volume).toHaveAttribute("aria-valuetext", "50%")
  await volume.press("End")
  await expect(preview.getByRole("status")).toContainText("over the 80% limit")
  await expect(volume).toHaveAttribute("aria-valuetext", "50%")
})

test("slider moves, and update refuses a narrow price range", async ({ page }) => {
  const preview = await openDemo(page, "slider")

  const status = preview.locator("output")

  await preview.getByRole("slider", { name: "Volume" }).press("ArrowRight")
  await expect(status).toHaveText("Volume is 76.")
  await preview.getByRole("slider", { name: "Bass" }).press("ArrowUp")
  await expect(status).toHaveText("Bass is 41.")

  const lowest = preview.getByRole("slider", { name: "Lowest price" })

  for (let i = 0; i < 6; i++) {
    await lowest.press("ArrowRight")
  }

  await expect(status).toHaveText("Showing £60 to £80.")
  await lowest.press("ArrowRight")
  await expect(status).toContainText("narrower than £20")
  await expect(lowest).toHaveValue("60")
})

test("timer counts down, pauses, finishes and resets", async ({ page }) => {
  await page.clock.install()

  const preview = await openDemo(page, "timer")

  const status = preview.getByRole("status")

  const clock = preview.getByRole("timer").first()

  await preview.getByRole("button", { name: "3 sec" }).click()
  await expect(clock).toContainText("03")
  await preview.getByRole("button", { name: "Start" }).first().click()
  await preview.getByRole("button", { name: "Pause" }).click()

  const paused = await clock.innerText()

  // Refused while a round is under way.
  await preview.getByRole("button", { name: "5 min", exact: true }).click()
  await expect(status).toContainText("Reset the timer")
  await page.clock.runFor(1200)
  expect(await clock.innerText()).toBe(paused)

  await preview.getByRole("button", { name: "Start" }).first().click()
  await expect(status).toHaveText("Time's up. Take a break.")
  await expect(clock).not.toContainText(/[1-9]/)
  await preview.getByRole("button", { name: "Reset" }).first().click()
  await expect(clock).toContainText("03")

  // A new length after "Time's up" shows that length.
  await preview.getByRole("button", { name: "Start" }).first().click()
  await expect(status).toHaveText("Time's up. Take a break.")
  await preview.getByRole("button", { name: "5 min", exact: true }).click()
  await expect(clock).toContainText("05")
  await expect(status).toContainText("Pick a length")
})

test("timer's stopwatch counts up", async ({ page }) => {
  const preview = await openDemo(page, "timer")

  const clock = preview.getByRole("timer").last()

  const before = await clock.innerText()

  await preview.getByRole("button", { name: "Start" }).last().click()
  await expect(clock).not.toHaveText(before, { timeout: 4000 })
  await expect.poll(() => clock.innerText()).not.toBe(before)
})

test("table sorts by amount", async ({ page }) => {
  const preview = await openDemo(page, "table")

  const first = preview.locator("tbody tr").first()

  const amount = preview.getByRole("button", { name: "Amount" })

  await amount.click()
  await expect(first).toContainText("£90.00")
  await expect(preview.locator("th[aria-sort=ascending]")).toBeVisible()
  await amount.click()
  await expect(first).toContainText("£1,250.00")
})

test("ticker moves until it's paused", async ({ page }) => {
  await page.clock.install()

  const preview = await openDemo(page, "ticker")

  const list = preview.getByRole("list").first()

  const before = await list.innerText()

  await expect.poll(() => list.innerText()).not.toBe(before)
  await preview.getByRole("button", { name: "Pause" }).click()

  const paused = await list.innerText()

  await page.clock.runFor(2600)
  expect(await list.innerText()).toBe(paused)
  await preview.getByRole("button", { name: "Resume" }).click()
  await expect.poll(() => list.innerText()).not.toBe(paused)

  // The yen has no smaller unit.
  await expect(preview).toContainText("¥150")
  await expect(preview).not.toContainText("¥150.")
})

test("relative-time ticks, and switches to 24 hours", async ({ page }) => {
  const preview = await openDemo(page, "relative-time")

  await expect(preview).toContainText("04:30 PM")

  const before = await preview.innerText()

  await expect.poll(() => preview.innerText()).not.toBe(before)
  await preview.getByRole("button", { name: "24-hour" }).click()
  await expect(preview).toContainText("16:30")
  await expect(preview).not.toContainText("PM")
})

test("list sorts between groups by key, and shipped rows stay", async ({ page }) => {
  const preview = await openDemo(page, "list")

  const note = preview.locator("output")

  const row = preview.getByRole("button", { name: "Move Export to CSV" })

  // Each step of a move is read out as what it was.
  await row.press("Space")
  await expect(preview).toContainText("Export to CSV, picked up, Next")
  await row.press("Escape")
  await expect(preview).toContainText("Export to CSV, move cancelled, Next")

  await row.press("Space")
  await row.press("ArrowRight")
  await expect(preview).toContainText("Export to CSV, moved, Later")
  await row.press("Space")
  await expect(preview).toContainText("Export to CSV, dropped, Later")
  await expect(note).toContainText("in Later")
  await expect(
    preview.getByRole("list", { name: "Later" }).getByRole("listitem")
  ).toHaveCount(4)

  const shipped = preview.getByRole("button", { name: "Move Passkey sign-in" })

  await shipped.press("Space")
  await shipped.press("ArrowLeft")
  await shipped.press("Space")
  await expect(note).toContainText("has shipped, so it can't move")
  await expect(
    preview.getByRole("list", { name: "Shipped" }).getByRole("listitem")
  ).toHaveCount(1)
})

test("kanban reads out what happened to a card", async ({ page }) => {
  const preview = await openDemo(page, "kanban")

  const card = preview.getByRole("button", { name: "Move Write the docs" })

  await card.press("Space")
  await expect(preview).toContainText("Write the docs, picked up, Backlog")
  await card.press("Escape")
  await expect(preview).toContainText("Write the docs, move cancelled, Backlog")
})

test("list drags a row into another group", async ({ page }) => {
  const preview = await openDemo(page, "list")

  const from = await preview.getByRole("button", {
    name: "Move Invite links that expire"
  }).boundingBox()

  const to = await preview.getByRole("button", { name: "Move Custom themes" })
    .boundingBox()

  await page.mouse.move((from?.x ?? 0) + 8, (from?.y ?? 0) + 8)
  await page.mouse.down()
  await page.mouse.move((to?.x ?? 0) + 8, (to?.y ?? 0) + 8, { steps: 12 })
  await page.mouse.up()
  await expect(preview.locator("output")).toContainText("in Later")
})

test("pin-list pins, keeps focus, and refuses a fourth", async ({ page }) => {
  const preview = await openDemo(page, "pin-list")

  const pinned = preview.getByRole("list", { name: "Pinned" }).getByRole(
    "listitem"
  )

  const alerts = preview.getByRole("button", { name: "Pin Alerts" })

  await alerts.click()
  await expect(pinned).toHaveCount(3)
  await expect(alerts).toBeFocused()

  await preview.getByRole("button", { name: "Pin Files" }).click()
  await expect(preview.getByRole("status")).toContainText(
    "3 are pinned already"
  )
  await expect(pinned).toHaveCount(3)

  await preview.getByRole("button", { name: "Unpin all" }).click()
  await expect(pinned).toHaveCount(0)
})

test("mini-calendar picks and pages, and refuses Sundays", async ({ page }) => {
  const preview = await openDemo(page, "mini-calendar")

  const status = preview.getByRole("status")

  const friday = preview.getByRole("button", { name: "Friday, March 13, 2026" })

  await friday.click()
  await expect(friday).toHaveAttribute("aria-pressed", "true")
  await friday.press("ArrowRight")
  await page.keyboard.press("ArrowRight")

  const sunday = preview.getByRole("button", { name: "Sunday, March 15, 2026" })

  await expect(sunday).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(status).toContainText("don't deliver on Sundays")
  await expect(sunday).toHaveAttribute("aria-pressed", "false")
  await expect(friday).toHaveAttribute("aria-pressed", "true")

  await preview.getByRole("button", { name: "Next 5 days" }).click()
  await expect(
    preview.getByRole("button", { name: "Tuesday, March 17, 2026" })
  ).toBeVisible()
  await expect(friday).toHaveCount(0)
})

test("calendar picks a day, not a booked one", async ({ page }) => {
  const preview = await openDemo(page, "calendar")

  const visit = preview.locator("ui-calendar").first()

  const day = (value: string) => visit.locator(`[data-value="${value}"]`)

  await day("2026-03-20").click()
  await expect(day("2026-03-20")).toHaveAttribute("aria-selected", "true")
  await day("2026-03-24").click({ force: true })
  await expect(preview.getByRole("status")).toHaveText("Visit on 2026-03-20.")
  await expect(day("2026-03-24")).toHaveAttribute("aria-selected", "false")

  await day("2026-03-20").press("ArrowLeft")
  await page.keyboard.press("Enter")
  await expect(preview.getByRole("status")).toHaveText("Visit on 2026-03-19.")

  await visit.locator("select").first().selectOption({ label: "June" })
  await expect(day("2026-06-10")).toBeVisible()
  await visit.getByRole("button").first().click()
  await expect(day("2026-05-13")).toBeVisible()
})

test("calendar's update refuses a stay over seven nights", async ({ page }) => {
  const preview = await openDemo(page, "calendar")

  const stay = preview.locator("ui-calendar").last()

  const status = preview.getByRole("status")

  await stay.locator("[data-value=\"2026-03-10\"]").click()
  await stay.locator("[data-value=\"2026-03-13\"]").click()
  await expect(status).toHaveText("3 nights, 2026-03-10 to 2026-03-13.")
  await stay.locator("[data-value=\"2026-03-03\"]").click()
  await stay.locator("[data-value=\"2026-03-28\"]").click()
  await expect(status).toContainText("25 nights is over the 7 night limit")
  await expect(stay.locator("[data-value=\"2026-03-10\"]"))
    .toHaveAttribute("aria-selected", "true")
  await expect(stay.locator("[data-value=\"2026-03-28\"]"))
    .toHaveAttribute("aria-selected", "false")

  await stay.locator("[data-value=\"2026-03-04\"]").click()
  await stay.locator("[data-value=\"2026-03-05\"]").click()
  await expect(status).toHaveText("1 night, 2026-03-04 to 2026-03-05.")
})

test("date-input edits a part, and update keeps the order", async ({ page }) => {
  const preview = await openDemo(page, "date-input")

  const status = preview.getByRole("status")

  const start = preview.getByRole("group", { name: "Contract start" })

  await start.locator("[data-type=day] input, input[data-type=day]").press(
    "ArrowUp"
  )
  await expect(status).toHaveText("Starts 2026-03-17.")
  await start.locator("[data-type=month] input, input[data-type=month]").press(
    "ArrowUp"
  )
  await expect(status).toContainText("so the start was kept")
  await expect(start.locator("input").first()).toHaveValue("03")

  // The same day is refused too, and the reason is still true.
  const end = preview.getByRole("group", { name: "Contract end" })

  for (let day = 3; day < 17; day++) {
    await end.locator("[data-type=day] input, input[data-type=day]").press(
      "ArrowUp"
    )
  }

  await start.locator("[data-type=month] input, input[data-type=month]").press(
    "ArrowUp"
  )
  await expect(status).toHaveText(
    "2026-04-17 isn't before the end, so the start was kept."
  )
  await end.locator("[data-type=month] input, input[data-type=month]").press(
    "ArrowDown"
  )
  await expect(status).toHaveText(
    "2026-03-17 isn't after the start, so the end was kept."
  )

  await preview.getByRole("group", { name: "Reminder" }).locator("input")
    .first().click()
  await page.keyboard.type("050420260930")
  await expect(status).toContainText("Reminder at 2026-04-05T09:30")
})

test("date-picker picks, closes, and refuses a past day", async ({ page }) => {
  const preview = await openDemo(page, "date-picker")

  const button = preview.getByRole("button", { name: /^Due date/ })

  await button.click()
  await page.locator("ui-date-picker [data-value=\"2026-10-12\"]").first()
    .click()
  await expect(preview.getByRole("status")).toContainText("has passed")
  await expect(button).toHaveAttribute("aria-expanded", "true")

  await page.locator("ui-date-picker [data-value=\"2026-10-16\"]").first()
    .click()
  await expect(button).toHaveText("16 October 2026")
  await expect(button).toHaveAttribute("aria-expanded", "false")
  await expect(button).toBeFocused()

  await button.click()
  await page.getByRole("button", { name: "Tomorrow" }).click()
  await expect(button).toHaveText("15 October 2026")

  const birthday = preview.getByRole("button", { name: /^Date of birth/ })

  await birthday.click()
  await expect(birthday).toHaveAttribute("aria-expanded", "true")
  await page.keyboard.press("Escape")
  await expect(birthday).toHaveAttribute("aria-expanded", "false")
  await expect(birthday).toBeFocused()
})

test("questionnaire asks, checks and hands over the answers", async ({ page }) => {
  const preview = await openDemo(page, "questionnaire")

  const next = preview.getByRole("button", { name: "Next" })

  await next.click()
  await expect(preview.getByRole("alert")).toHaveText(
    "Choose an answer to go on."
  )
  await preview.getByRole("radio", { name: "Hiking" }).check()
  await expect(preview.getByRole("alert")).toHaveCount(0)

  // One answer: typing takes the choice's place.
  await preview.getByRole("textbox").fill("Sailing")
  await expect(preview.getByRole("radio", { name: "Hiking" })).not.toBeChecked()
  await preview.getByRole("textbox").press("Enter")

  // Focus is on the new question, so its letters work at once.
  await expect(preview).toContainText("Question 2 of 3")
  await page.keyboard.press("a")
  await page.keyboard.press("c")
  await expect(preview.getByRole("checkbox", { name: "Transfers" }))
    .toBeChecked()
  await page.keyboard.press("Enter")

  await expect(preview).toContainText("Question 3 of 3")
  await preview.getByRole("button", { name: "Previous" }).click()
  await expect(preview.getByRole("checkbox", { name: "A local guide" }))
    .toBeChecked()
  await preview.getByRole("button", { name: "Skip" }).click()

  await preview.getByRole("textbox").fill("Ines Moreau")
  await preview.getByRole("button", { name: "Send answers" }).click()
  await expect(preview.getByRole("definition")).toHaveText([
    "Sailing",
    "Skipped",
    "Ines Moreau"
  ])
  await preview.getByRole("button", { name: "Start again" }).click()
  await expect(preview).toContainText("Question 1 of 3")
})

test("gantt moves and resizes a bar, and refuses an early start", async ({ page }) => {
  const preview = await openDemo(page, "gantt")

  const status = preview.getByRole("status")

  const help = preview.getByRole("button", { name: /^Help pages, .* to / })

  await help.press("ArrowRight")
  await expect(status).toHaveText("Help pages runs 2 Apr to 19 Apr.")
  await help.press("Shift+ArrowLeft")
  await expect(status).toHaveText("Help pages runs 2 Apr to 18 Apr.")

  // Three days of 8 pixels, from the middle of a bar.
  const design = preview.getByRole("button", { name: /^Design, .* to / })

  const box = await design.boundingBox()

  const width = box?.width ?? 1

  await drag(page, box, [[0.5, 0.5], [0.5 - 24 / width, 0.5]])
  await expect(status).toHaveText("Design runs 2 Mar to 17 Mar.")

  // Its end edge.
  await drag(
    page,
    await design.boundingBox(),
    [[1 - 5 / width, 0.5], [1 + 11 / width, 0.5]]
  )
  await expect(status).toHaveText("Design runs 2 Mar to 19 Mar.")

  const build = preview.getByRole("button", { name: /^Build, .* to / })

  // Design ends on 19 March, so Build can start on the 20th at the earliest.
  for (let i = 0; i < 4; i++) {
    await build.press("ArrowLeft")
  }

  await expect(status).toHaveText(
    "Build waits for Design, which ends on 19 Mar, so it stayed."
  )
  await expect(build).toHaveAccessibleName(/20 Mar 2026 to /)
})

test("gantt puts a bar back on Escape, and zooms", async ({ page }) => {
  const preview = await openDemo(page, "gantt")

  const bar = preview.getByRole("button", { name: /^Design, .* to / })

  const box = await bar.boundingBox()

  const x = (box?.x ?? 0) + 30

  const y = (box?.y ?? 0) + 10

  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 40, y, { steps: 4 })
  await expect(bar).toHaveAttribute("data-dragging", "")
  await expect(bar).toHaveAccessibleName(/10 Mar 2026/)

  // A second finger neither ends the drag nor restarts it.
  await bar.dispatchEvent("pointerdown", {
    pointerId: 7,
    button: 0,
    clientX: x
  })
  await bar.dispatchEvent("pointerup", { pointerId: 7 })
  await expect(bar).toHaveAttribute("data-dragging", "")
  await expect(bar).toHaveAccessibleName(/10 Mar 2026/)
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(bar).toHaveAccessibleName(/5 Mar 2026/)

  await preview.getByRole("button", { name: "Quarter" }).click()
  await expect.poll(async () => (await bar.boundingBox())?.width).toBe(64)

  // Safari doesn't focus a pressed button, and nor does a synthetic press.
  const build = preview.getByRole("button", { name: /^Build, .* to / })

  await build.dispatchEvent("pointerdown", { pointerId: 1, button: 0 })
  await expect(build).toBeFocused()
})

test("map zooms and pans by key, button and pointer", async ({ page }) => {
  const preview = await openDemo(page, "map")

  const map = preview.getByRole("region", { name: "Map of Port Ellery" })

  const drawing = map.locator("svg")

  await preview.getByRole("button", { name: "Zoom in" }).click()
  await expect(drawing).not.toHaveAttribute("viewBox", "0 0 800 560")
  await preview.getByRole("button", { name: "Zoom out" }).click()
  await expect(drawing).toHaveAttribute("viewBox", "0 0 800 560")

  await map.press("+")

  const zoomed = await drawing.getAttribute("viewBox")

  await map.press("ArrowRight")
  await expect(drawing).not.toHaveAttribute("viewBox", zoomed ?? "")

  const panned = await drawing.getAttribute("viewBox")

  await drag(page, await map.boundingBox(), [[0.3, 0.8], [0.4, 0.7]])
  await expect(drawing).not.toHaveAttribute("viewBox", panned ?? "")

  // A second finger doesn't end the first one's drag.
  await page.mouse.down()
  await expect(map).toHaveAttribute("data-dragging", "")
  await map.dispatchEvent("pointerdown", { pointerId: 7, button: 0 })
  await map.dispatchEvent("pointerup", { pointerId: 7 })
  await expect(map).toHaveAttribute("data-dragging", "")
  await page.mouse.up()

  // With no popup open, Escape is left for a dialog around the map.
  await page.evaluate(() => {
    window.addEventListener("keydown", (event) => {
      document.body.dataset["prevented"] = String(event.defaultPrevented)
    })
  })
  await map.press("Escape")
  await expect(page.locator("body")).toHaveAttribute("data-prevented", "false")

  const wheel = await drawing.getAttribute("viewBox")

  await page.keyboard.down("Control")
  await page.mouse.wheel(0, -60)
  await page.keyboard.up("Control")
  await expect(drawing).not.toHaveAttribute("viewBox", wheel ?? "")
})

test("map opens a popup, and update refuses a closed place", async ({ page }) => {
  const preview = await openDemo(page, "map")

  const status = preview.getByRole("status")

  const library = preview.getByRole("button", { name: "Old Library" })

  await library.press("Enter")

  const popup = preview.getByRole("group", { name: "Old Library" })

  await popup.getByRole("button", { name: "Add to the walk" }).click()
  await expect(status).toHaveText("Walk: Tide Bakery, Old Library.")

  // A menu in the popup takes its own Escape, as this listener does.
  await popup.getByRole("button", { name: "Close" }).evaluate((button) => {
    button.addEventListener("keydown", (event) => event.preventDefault(), {
      once: true
    })
  })
  await popup.getByRole("button", { name: "Close" }).press("Escape")
  await expect(popup).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(popup).toHaveCount(0)
  await expect(library).toBeFocused()

  await preview.getByRole("button", { name: "Lighthouse" }).click()
  await preview.getByRole("button", { name: "Add to the walk" }).click()
  await expect(status).toContainText("is closed")
  await preview.getByRole("button", { name: "Close" }).click()
  await expect(preview.getByRole("button", { name: "Lighthouse" }))
    .toBeFocused()

  await preview.getByRole("button", { name: "Ferry Steps" }).click()
  await preview.getByRole("button", { name: "Add to the walk" }).click()
  await preview.getByRole("button", { name: "Glasshouse" }).click()
  await preview.getByRole("button", { name: "Add to the walk" }).click()
  await expect(status).toContainText("3 stops at most")
})

test("signature-pad draws, undoes, downloads and locks", async ({ page }) => {
  const preview = await openDemo(page, "signature-pad")

  const status = preview.getByRole("status")

  const pad = preview.getByRole("img", { name: /^Signature/ })

  const lines = pad.locator("path")

  await preview.getByRole("button", { name: "Accept" }).click()
  await expect(status).toHaveText("Sign or type your name first.")

  await drag(page, await pad.boundingBox(), [[0.2, 0.7], [0.5, 0.3]])
  await expect(status).toHaveText("1 stroke.")
  await drag(page, await pad.boundingBox(), [[0.5, 0.3], [0.6, 0.7]])
  await expect(status).toHaveText("2 strokes.")
  await preview.getByRole("button", { name: "Undo the last stroke" }).click()
  await expect(lines).toHaveCount(1)

  const svg = page.waitForEvent("download")

  await preview.getByRole("button", { name: "SVG" }).click()
  expect(await readFile(await (await svg).path(), "utf8")).toContain(
    await lines.getAttribute("d") ?? "a path"
  )

  const png = page.waitForEvent("download")

  await preview.getByRole("button", { name: "PNG" }).click()

  const bytes = await readFile(await (await png).path())

  // The PNG signature, and more than an empty picture's few bytes.
  expect(bytes.subarray(1, 4).toString()).toBe("PNG")
  expect(bytes.length).toBeGreaterThan(1500)

  await preview.getByRole("button", { name: "Accept" }).click()
  await expect(status).toHaveText("Accepted with your signature.")
  await preview.getByRole("button", { name: "Clear the signature" }).click()
  await expect(status).toContainText("the signature is final")
  await expect(lines).toHaveCount(1)
})

test("signature-pad keeps one finger's stroke when another lands", async ({ page }) => {
  const preview = await openDemo(page, "signature-pad")

  const pad = preview.getByRole("img", { name: /^Signature/ })

  await pad.scrollIntoViewIfNeeded()

  const box = await pad.boundingBox()

  const x = box?.x ?? 0

  const y = box?.y ?? 0

  let at = { x: 40, y: 40 }

  // A hand moves at most once a frame.
  const glide = async (toX: number, toY: number) => {
    const from = at

    for (const part of [0.25, 0.5, 0.75, 1]) {
      await page.evaluate(() =>
        new Promise((resolve) => {
          requestAnimationFrame(resolve)
        })
      )
      await page.mouse.move(
        x + from.x + (toX - from.x) * part,
        y + from.y + (toY - from.y) * part
      )
    }

    at = { x: toX, y: toY }
  }

  await page.mouse.move(x + 40, y + 40)
  await page.mouse.down()
  await glide(90, 60)
  await pad.dispatchEvent("pointerdown", { pointerId: 7, button: 0 })
  await pad.dispatchEvent("pointerup", { pointerId: 7 })
  await glide(140, 40)
  await page.mouse.up()
  await expect(preview.getByRole("status")).toHaveText("1 stroke.")

  // All 8 moves are in the one path.
  await expect.poll(async () =>
    (await pad.locator("path").first().getAttribute("d"))?.length
  ).toBeGreaterThan(60)
})

test("signature-pad draws nothing for a press the browser cancels at once", async ({ page }) => {
  const preview = await openDemo(page, "signature-pad")

  const pad = preview.getByRole("img", { name: /^Signature/ })

  await pad.evaluate((node) => {
    for (const type of ["pointerdown", "pointercancel"]) {
      node.dispatchEvent(
        new PointerEvent(type, { pointerId: 7, button: 0, bubbles: true })
      )
    }
  })
  await drag(page, await pad.boundingBox(), [[0.2, 0.7], [0.5, 0.3]])
  await expect(preview.getByRole("status")).toHaveText("1 stroke.")

  // A tap is a dot, even when it ends before the pad is measured.
  await pad.evaluate((node) => {
    for (const type of ["pointerdown", "pointerup"]) {
      node.dispatchEvent(
        new PointerEvent(type, { pointerId: 8, button: 0, bubbles: true })
      )
    }
  })
  await expect(preview.getByRole("status")).toHaveText("2 strokes.")
})

test("signature-pad's SVG file takes path data only", () => {
  const svg = signatureToSvg(["M1 2 L3.5 -4", "\"/><script>x</script>"])

  expect(svg).toContain("<path d=\"M1 2 L3.5 -4\"/>")
  expect(svg).not.toContain("<script")
})

test("signature-pad takes a typed name instead", async ({ page }) => {
  const preview = await openDemo(page, "signature-pad")

  await preview.getByRole("textbox").fill("Ines Moreau")
  await preview.getByRole("button", { name: "Accept" }).click()
  await expect(preview.getByRole("status")).toHaveText(
    "Accepted by Ines Moreau."
  )
})
