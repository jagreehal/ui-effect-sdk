// The gallery's navigation, layout and feedback components: every rule of `update`.
import type { Locator } from "@playwright/test"
import { expect, openDemo, test } from "./fixtures.ts"

const boxOf = async (locator: Locator) => {
  const box = await locator.boundingBox()

  expect(box).not.toBeNull()

  return box ?? { x: 0, y: 0, width: 0, height: 0 }
}

const widthOf = async (locator: Locator) => (await boxOf(locator)).width

test("Tabs: arrows choose, and Billing is shut until you own the project", async ({ page }) => {
  const demo = await openDemo(page, "tabs")
  const list = demo.getByRole("tablist", { name: "Project" })
  const billing = list.getByRole("tab", { name: "Billing" })

  await list.getByRole("tab", { name: "Traffic" }).click()
  await expect(demo.getByText("1,204 visits since Monday")).toBeVisible()
  await expect(demo.getByText("Eight tasks are open")).toBeHidden()

  await page.keyboard.press("ArrowRight")
  await expect(list.getByRole("tab", { name: "People" }))
    .toHaveAttribute("aria-selected", "true")
  await page.keyboard.press("ArrowRight")
  await expect(billing).toBeFocused()
  await expect(billing).toHaveAttribute("aria-selected", "false")

  await demo.getByRole("button", { name: "Become the owner" }).click()
  await billing.click()
  await expect(demo.getByText("The Team plan renews")).toBeVisible()
  await demo.getByRole("button", { name: "Give it away" }).click()
  await expect(demo.getByText("Eight tasks are open")).toBeVisible()

  await demo.getByRole("tab", { name: "Week" }).focus()
  await page.keyboard.press("ArrowDown")
  await expect(demo.getByText("4,870 visits this month")).toBeVisible()
})

test("Breadcrumb: a link climbs, the menu holds the middle, and the end stops", async ({ page }) => {
  const demo = await openDemo(page, "breadcrumb")
  const trail = demo.getByRole("navigation", { name: "Breadcrumb" })
  const deeper = demo.getByRole("button", { name: "Go deeper" })

  await trail.getByRole("button", { name: "Show the levels between" }).click()
  await page.getByRole("menuitem", { name: "Coast" }).click()
  await expect(demo.getByText("Reading Coast, level 3 of 5.")).toBeVisible()
  await expect(trail.locator("[aria-current=page]")).toHaveText("Coast")

  await deeper.click()
  await deeper.click()
  await expect(demo.getByText("Reading Waders, level 5 of 5.")).toBeVisible()
  await expect(deeper).toHaveAttribute("aria-disabled", "true")

  await trail.getByRole("link", { name: "Home" }).click()
  await expect(demo.getByText("Reading Home, level 1 of 5.")).toBeVisible()
  await expect(page).toHaveURL(/\/docs\/gallery\/breadcrumb$/)
})

test("Navigation Menu: panels open by key and pointer, and a link shuts them", async ({ page }) => {
  const demo = await openDemo(page, "navigation-menu")
  const visit = demo.getByRole("button", { name: "Visit" })
  const tickets = page.getByRole("link", { name: /^Tickets/ })

  await visit.click()
  await expect(tickets).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(tickets).toBeHidden()
  await expect(visit).toBeFocused()

  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("link", { name: /^Opening hours/ }))
    .toBeFocused()
  await tickets.click()
  await expect(demo.getByText("You are on: Tickets")).toBeVisible()
  await expect(tickets).toBeHidden()

  await demo.getByRole("button", { name: "Gardens" }).hover()
  await expect(page.getByRole("link", { name: /^Orchard/ })).toBeVisible()
  await demo.getByRole("link", { name: "Shop" }).click()
  await expect(demo.getByRole("link", { name: "Shop" }))
    .toHaveAttribute("aria-current", "page")
  await expect(page).toHaveURL(/\/docs\/gallery\/navigation-menu$/)
})

test("Pagination: numbers, steps and arrows share a page, and the ends stop", async ({ page }) => {
  const demo = await openDemo(page, "pagination")
  const pages = demo.getByRole("navigation", { name: "Pagination" })
  const next = pages.getByRole("button", { name: "Go to next page" })

  await next.click()
  await expect(demo.getByText("Orders 41 to 60 of 236")).toBeVisible()
  await pages.getByRole("button", { name: "Page 12" }).click()
  await expect(demo.getByText("Orders 221 to 236 of 236")).toBeVisible()
  await expect(next).toHaveAttribute("aria-disabled", "true")

  await demo.getByRole("navigation", { name: "Orders, arrows only" })
    .getByRole("button", { name: "Go to previous page" }).click()
  await expect(pages.getByRole("button", { name: "Page 11" }))
    .toHaveAttribute("aria-current", "page")
})

test("Sidebar: folds, opens at a section, and remembers the page", async ({ page }) => {
  const demo = await openDemo(page, "sidebar")
  const panel = demo.getByRole("complementary", { name: "Garden" })
  const toggle = demo.getByRole("button", { name: "Toggle sidebar" })
  const shed = panel.getByRole("button", { name: "Shed" })

  await toggle.click()
  await expect(toggle).toHaveAttribute("aria-expanded", "false")
  await expect.poll(() => widthOf(panel)).toBeLessThan(50)
  await expect(panel.getByRole("link", { name: "Resting" })).toHaveCount(0)
  await shed.hover()
  await expect(page.getByRole("tooltip").filter({ hasText: "Shed" }))
    .toBeVisible()

  // Folded, a section opens the sidebar at it.
  await shed.click()
  await expect.poll(() => widthOf(panel)).toBeGreaterThan(200)
  await panel.getByRole("link", { name: "Tools" }).click()
  await expect(demo.getByText("Tools at Hill Street.")).toBeVisible()
  await expect(panel.getByRole("link", { name: "Tools" }))
    .toHaveAttribute("aria-current", "page")
  await shed.click()
  await expect(panel.getByRole("link", { name: "Tools" })).toHaveCount(0)

  await page.keyboard.press("Control+b")
  await expect(toggle).toHaveAttribute("aria-expanded", "false")
  await page.keyboard.press("Meta+b")
  await expect(toggle).toHaveAttribute("aria-expanded", "true")

  await panel.getByRole("button", { name: /Hill Street/ }).click()
  await page.getByRole("menuitem", { name: "Canal Side" }).click()
  await expect(demo.getByText("Tools at Canal Side.")).toBeVisible()
  await panel.getByRole("button", { name: /Nadia Bloom/ }).click()
  await page.getByRole("menuitem", { name: "Notifications" }).click()
  await expect(demo.getByText("Notifications would open here.")).toBeVisible()
  await expect(page).toHaveURL(/\/docs\/gallery\/sidebar$/)
})

test("Sidebar: on a phone it is a sheet inside its frame", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })

  const demo = await openDemo(page, "sidebar")
  const sheet = demo.getByRole("dialog", { name: "Garden" })
  const toggle = demo.getByRole("button", { name: "Toggle sidebar" })

  await toggle.click()
  await expect(sheet).toBeVisible()
  await expect(sheet.getByRole("button", { name: "Close sidebar" }))
    .toBeFocused()
  await page.keyboard.press("Escape")
  await expect(sheet).toHaveCount(0)
  await expect(toggle).toBeFocused()

  await page.keyboard.press("Control+b")
  await sheet.getByRole("link", { name: "Messages" }).click()
  await expect(sheet).toHaveCount(0)
  await expect(demo.getByText("Messages at Hill Street.")).toBeVisible()

  await toggle.click()
  await expect(sheet).toBeVisible()

  // Escape closes a menu in the sheet first, even before the menu has the focus.
  await sheet.getByRole("button", { name: /Hill Street/ }).click()

  const item = page.getByRole("menuitem", { name: "Canal Side" })

  await expect(item).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(item).toBeHidden()
  await expect(sheet).toBeVisible()

  // So does an open combobox, on the document.
  const messages = sheet.getByRole("link", { name: "Messages" })

  await messages.evaluate((link) => {
    link.setAttribute("role", "combobox")
    link.setAttribute("aria-expanded", "true")
    document.addEventListener("keydown", (event) => event.preventDefault(), {
      once: true
    })
    link.focus()
  })
  await page.keyboard.press("Escape")
  await expect(sheet).toBeVisible()
  await sheet.locator("[role=combobox]").evaluate((link) => {
    link.removeAttribute("role")
    link.removeAttribute("aria-expanded")
  })

  // Wait for the slide to end, or the click below lands on the sheet.
  await expect.poll(() =>
    sheet.evaluate((element) => element.getAnimations({ subtree: true }).length)
  ).toBe(0)

  const [box, frame] = await Promise.all([
    boxOf(sheet),
    boxOf(demo)
  ])

  expect(box.y).toBeGreaterThan(frame.y)
  expect(box.height).toBeLessThan(frame.height)

  // The dimmed page beside the sheet.
  await page.mouse.click(box.x + box.width + 20, box.y + 200)
  await expect(sheet).toHaveCount(0)
})

test("Sidebar: under reduced motion nothing slides", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })

  const demo = await openDemo(page, "sidebar")
  const panel = demo.locator("aside")

  await expect(panel).toHaveCSS("transition-property", "none")
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(panel).toHaveCSS("transition-property", "none")
  await demo.getByRole("button", { name: "Toggle sidebar" }).click()
  await expect(demo.getByRole("dialog", { name: "Garden" })).toBeVisible()
  await expect(panel).toHaveCSS("transition-property", "none")
})

test("Separator: none sits in a description list", async ({ page }) => {
  const demo = await openDemo(page, "separator")

  await expect(demo.getByText("18:41")).toBeVisible()
  await expect(demo.locator("dl ui-separator")).toHaveCount(0)
})

test("Skip Nav: the link shows with focus and jumps past the menu", async ({ page }) => {
  const demo = await openDemo(page, "skip-nav")
  const link = demo.getByRole("link", { name: "Skip to content" })

  expect(await widthOf(link)).toBeLessThan(5)
  await demo.getByRole("button", { name: "Arrive by keyboard" }).click()
  await expect(link).toBeFocused()
  await expect.poll(() => widthOf(link)).toBeGreaterThan(80)
  await page.keyboard.press("Tab")
  await expect(demo.getByText("Focus is on News, in the menu.")).toBeVisible()
  await page.keyboard.press("Shift+Tab")
  await page.keyboard.press("Enter")
  await expect(demo.getByText("Focus is on the content, past the menu."))
    .toBeVisible()
  await expect(page).toHaveURL(/\/docs\/gallery\/skip-nav/)
  await expect(demo.getByText("Plum cake for a crowd")).toBeInViewport()
})

test("Steps: refuses to go on without a crossing, keeps limits and books", async ({ page }) => {
  const demo = await openDemo(page, "steps")
  const steps = demo.getByRole("list").first()
  const next = demo.getByRole("button", { name: "Next" })

  await next.click()
  await expect(demo.getByText("First pick a crossing.")).toBeVisible()
  await expect(steps.getByRole("button", { name: /Crossing/ }))
    .toHaveAttribute("aria-current", "step")

  await demo.getByRole("button", { name: "11:40" }).click()
  await next.click()

  const more = demo.getByRole("button", { name: "One person more" })

  for (let people = 2; people < 6; people++) {
    await more.click()
  }

  await expect(demo.getByText("6 people")).toBeVisible()
  await more.click()
  await expect(demo.getByText("Six people at most")).toBeVisible()
  await expect(demo.getByText("6 people")).toBeVisible()

  await demo.getByRole("button", { name: "Back" }).click()
  await expect(demo.getByRole("button", { name: "11:40" })).toBeVisible()
  await steps.getByRole("button", { name: /Crossing/ }).focus()
  await page.keyboard.press("ArrowRight")
  await expect(steps.getByRole("button", { name: /People/ })).toBeFocused()
  await page.keyboard.press("Enter")
  await next.click()
  await demo.getByRole("button", { name: "Pay $84" }).click()
  await expect(demo.getByText("Booked. See you at the pier before 11:40."))
    .toBeVisible()

  // A finished booking stays as it is.
  await steps.getByRole("button", { name: /Crossing/ }).click()
  await expect(demo.getByText("Booked. See you at the pier")).toBeVisible()
  await demo.getByRole("button", { name: "Book another" }).click()
  await expect(demo.getByRole("button", { name: "11:40" }))
    .toHaveAttribute("aria-pressed", "false")

  await demo.getByRole("button", { name: /Swim/ }).click()
  await expect(demo.getByText("The bay is shallow until noon.")).toBeVisible()
})

test("Table of Contents: follows the scroll, and a link jumps in the box only", async ({ page }) => {
  const demo = await openDemo(page, "toc")
  const outline = demo.getByRole("navigation", { name: "On this page" })
  const recipe = demo.getByRole("region", { name: "Recipe" })
  const link = (name: string) => outline.getByRole("link", { name })

  await expect(link("Wake the starter"))
    .toHaveAttribute("aria-current", "location")

  const scrolled = await page.evaluate(() => scrollY)

  await link("Let it rest").click()
  await expect(link("Let it rest"))
    .toHaveAttribute("aria-current", "location")
  await expect(demo.getByRole("heading", { name: "Let it rest" }))
    .toBeFocused()
  await expect(link("Wake the starter")).not.toHaveAttribute("data-active")
  expect(await page.evaluate(() => scrollY)).toBe(scrolled)

  await recipe.evaluate((box) => box.scrollTo(0, box.scrollHeight))
  await expect(link("Keep it")).toHaveAttribute("data-active")

  await link("Bake it").focus()
  await page.keyboard.press("ArrowUp")
  await expect(link("Let it rest")).toBeFocused()
  await expect(page).toHaveURL(/\/docs\/gallery\/toc$/)

  // A modified click is the browser's: it opens the link in a new tab.
  const [tab] = await Promise.all([
    page.context().waitForEvent("page"),
    link("Keep it").click({ modifiers: ["ControlOrMeta"] })
  ])

  await tab.close()
  await expect(demo.getByRole("heading", { name: "Keep it" })).not
    .toBeFocused()

  // Between two headings far apart, none on screen: the last one above.
  await page.addStyleTag({
    content: "[aria-label=Recipe] section { min-height: 1000px }"
  })
  await recipe.evaluate((box) => box.scrollTo(0, 500))
  await expect(link("Wake the starter"))
    .toHaveAttribute("aria-current", "location")
  await recipe.evaluate((box) => box.scrollTo(0, 2500))
  await expect(link("Fold, don't knead"))
    .toHaveAttribute("aria-current", "location")

  // With no box that scrolls, the page does, even when `html` says it may.
  await page.addStyleTag({
    content:
      "html { overflow-y: scroll } [aria-label=Recipe] { height: auto; overflow: auto visible }"
  })
  await recipe.evaluate((box) => {
    box.style.overflowX = "auto"
    box.style.overflowY = "visible"
    scrollBy(0, 500)
  })
  await link("Let it rest").click()
  await expect.poll(async () => {
    const { y } = await boxOf(
      demo.getByRole("heading", { name: "Let it rest" })
    )

    return Math.abs(y - 20)
  }).toBeLessThan(3)
})

test("Direction: the arrow keys turn with the page", async ({ page }) => {
  const demo = await openDemo(page, "direction")

  await demo.getByRole("link", { name: "كتب" }).focus()
  await page.keyboard.press("ArrowLeft")
  await expect(demo.getByRole("link", { name: "أفلام" })).toBeFocused()

  // The step's name is the word on it.
  await expect(demo.getByRole("button", { name: "التالي" })).toBeVisible()
  await demo.getByRole("button", { name: "English" }).click()
  await demo.getByRole("link", { name: "Books" }).focus()
  await page.keyboard.press("ArrowLeft")
  await expect(demo.getByRole("link", { name: "Books" })).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(demo.getByRole("link", { name: "Films" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(demo.getByRole("link", { name: "Films" }))
    .toHaveAttribute("aria-current", "page")

  const start = await demo.getByRole("link", { name: "Books" }).boundingBox()
  const end = await demo.getByRole("link", { name: "Maps" }).boundingBox()

  expect(start?.x).toBeLessThan(end?.x ?? 0)
  await demo.getByRole("button", { name: "Next" }).click()
  await expect(demo.getByRole("button", { name: "Page 2" }))
    .toHaveAttribute("aria-current", "page")
})

test("Resizable: drags, steps by key, keeps the minimum and shuts", async ({ page }) => {
  const demo = await openDemo(page, "resizable")
  const handle = demo.getByRole("separator", { name: "Resize chapters" })

  await handle.focus()
  await page.keyboard.press("ArrowRight")
  await expect(demo.getByText("Columns 45 to 55, rows 30 to 70")).toBeVisible()
  await page.keyboard.press("End")
  await expect(demo.getByText("Columns 70 to 30")).toBeVisible()

  const box = await handle.boundingBox()
  const x = box?.x ?? 0
  const y = (box?.y ?? 0) + 40

  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - 100, y, { steps: 5 })
  await page.mouse.up()
  await expect(demo.getByText(/Columns 4\d to 5\d/)).toBeVisible()

  await demo.getByRole("button", { name: "Hide chapters" }).click()
  await expect(demo.getByText("Columns 0 to 100")).toBeVisible()
  await expect.poll(() => widthOf(demo.locator("ui-resizable-panel").first()))
    .toBeLessThan(2)
  await demo.getByRole("button", { name: "Show chapters" }).click()
  await expect(demo.getByText("Columns 40 to 60")).toBeVisible()

  await demo.getByRole("separator", { name: "Resize outline" }).focus()
  await page.keyboard.press("ArrowUp")
  await expect(demo.getByText("rows 25 to 75")).toBeVisible()
})

test("Scroll Area: scrolls by key, and its scrollbar drags", async ({ page }) => {
  const demo = await openDemo(page, "scroll-area")
  const stops = demo.getByRole("region", { name: "Bus stops" })
  const top = () => stops.evaluate((node) => node.scrollTop)

  await stops.focus()
  await page.keyboard.press("End")
  await expect.poll(top).toBeGreaterThan(500)
  await page.keyboard.press("Home")
  await expect.poll(top).toBe(0)

  await stops.hover()

  const thumb = demo.locator("ui-scroll-area-thumb").first()

  await expect(demo.locator("ui-scroll-area-scrollbar").first())
    .toHaveCSS("opacity", "1")

  const box = await thumb.boundingBox()
  const x = (box?.x ?? 0) + (box?.width ?? 0) / 2
  const y = (box?.y ?? 0) + 10

  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y + 80, { steps: 4 })
  await page.mouse.up()
  await expect.poll(top).toBeGreaterThan(200)
})

test("Card: refuses a bad address and a short password", async ({ page }) => {
  const demo = await openDemo(page, "card")
  const submit = demo.getByRole("button", { name: "Sign in" })

  await demo.getByRole("textbox", { name: "Email" }).fill("wren")
  await submit.click()
  await expect(demo.getByText("That isn't an email address.")).toBeVisible()
  await demo.getByRole("textbox", { name: "Email" }).fill("wren@example.com")
  await demo.getByLabel("Password").fill("plum")
  await page.keyboard.press("Enter")
  await expect(demo.getByText("The password is 4 too short.")).toBeVisible()
  await demo.getByLabel("Password").fill("plum-cake")
  await submit.click()
  await expect(demo.getByText("Signed in as wren@example.com.")).toBeVisible()
  await expect(demo.getByLabel("Password")).toHaveValue("")
  await demo.getByRole("button", { name: "Sign up" }).click()
  await expect(demo.getByText("Get a plot")).toBeVisible()
  await expect(demo.getByLabel("Password"))
    .toHaveAttribute("autocomplete", "new-password")
})

test("Item, Announcement and Alert: their buttons and links", async ({ page }) => {
  const item = await openDemo(page, "item")

  await item.getByRole("button", { name: "Pause" }).click()
  await expect(item.getByText("The digest stopped.")).toBeVisible()
  await item.getByRole("button", { name: "Resume" }).click()
  await expect(item.getByText("The digest is back on.")).toBeVisible()
  await item.getByRole("link", { name: "Your studio is verified" }).click()
  await expect(item.getByText("The verified badge would open")).toBeVisible()

  const announcement = await openDemo(page, "announcement")

  await announcement.getByRole("link", { name: /Offline maps/ }).click()
  await expect(announcement.getByText("The release notes would open here."))
    .toBeVisible()
  await expect(page).toHaveURL(/\/docs\/gallery\/announcement$/)

  const alert = await openDemo(page, "alert")

  await alert.getByRole("button", { name: "Retry" }).click()
  await expect(alert.getByText("Backup saved")).toBeVisible()
  await alert.getByRole("button", { name: "Undo" }).click()
  await expect(alert.getByRole("alert")).toContainText("backup failed")
})

test("Circular Progress: counts, and stops at both ends", async ({ page }) => {
  const demo = await openDemo(page, "circular-progress")
  const ring = demo.getByRole("progressbar", { name: "Water today" })
  const more = demo.getByRole("button", { name: "One glass more" })
  const less = demo.getByRole("button", { name: "One glass less" })

  await more.click()
  await expect(ring).toHaveAttribute("aria-valuenow", "7")
  await expect(demo.getByText("88%")).toBeVisible()
  await more.click()
  await expect(demo.getByText("All 8 glasses.")).toBeVisible()
  await expect(more).toHaveAttribute("aria-disabled", "true")

  for (let glasses = 8; glasses > 0; glasses--) {
    await less.click()
  }

  await expect(demo.getByText("0 of 8 glasses.")).toBeVisible()
  await expect(less).toHaveAttribute("aria-disabled", "true")
})

test("Progress and Spinner: run to the end, one at a time", async ({ page }) => {
  const progress = await openDemo(page, "progress")
  const bar = progress.getByRole("progressbar", { name: "Holiday photos" })

  await progress.getByRole("button", { name: "Start over" }).click()
  await expect(progress.getByText("Counting the photos…")).toBeVisible()
  await expect(bar).not.toHaveAttribute("aria-valuenow")
  await expect(progress.getByText("All 12 photos are up.")).toBeVisible()
  await expect(bar).toHaveAttribute("aria-valuenow", "100")

  const spinner = await openDemo(page, "spinner")

  await spinner.getByRole("button", { name: "Pay" }).click()
  await expect(spinner.getByText("Paying for ferry tickets…")).toBeVisible()
  await expect(spinner.getByRole("button", { name: "Paying" }))
    .toHaveAttribute("aria-disabled", "true")
  await expect(spinner.getByText("Ferry tickets are paid")).toBeVisible()
})

test("Empty and Skeleton: content comes and goes", async ({ page }) => {
  const empty = await openDemo(page, "empty")

  await empty.getByRole("button", { name: "Import three" }).click()
  await expect(empty.getByRole("listitem")).toHaveCount(3)

  for (const album of ["Lisbon", "Garden", "Night walks"]) {
    await empty.getByRole("button", { name: `Delete ${album}` }).click()
  }

  await expect(empty.getByText("No albums yet")).toBeVisible()
  await empty.getByRole("button", { name: "New album" }).click()
  await expect(empty.getByText("Untitled album")).toBeVisible()

  const skeleton = await openDemo(page, "skeleton")

  await skeleton.getByRole("button", { name: "Finish loading" }).click()
  await expect(skeleton.getByText("A week by the fjord")).toBeVisible()
  await skeleton.getByRole("button", { name: "Load again" }).click()
  await expect(skeleton.getByText("A week by the fjord")).toHaveCount(0)
})

test("Type Table: rows open together, and a disabled one stays shut", async ({ page }) => {
  const demo = await openDemo(page, "type-table")

  await demo.getByRole("button", { name: /onMove/ }).click()
  await expect(demo.getByText("Runs when someone lets go")).toBeVisible()
  await expect(demo.getByText("Open: zoom, onMove.")).toBeVisible()
  await demo.getByRole("button", { name: /zoom\?/ }).click()
  await expect(demo.getByText("How close the map starts")).toBeHidden()
  await demo.getByRole("button", { name: /tilt/ }).focus()
  await page.keyboard.press("Enter")
  await expect(demo.getByText("Only on maps drawn in 3D.")).toBeHidden()
  await expect(demo.getByText("Open: onMove.")).toBeVisible()
})
