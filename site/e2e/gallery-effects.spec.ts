// The gallery's effects, frames and layout helpers: what their controls do,
// and what holds still when someone asks for that.
import type { Locator } from "@playwright/test"
import { expect, openDemo, test } from "./fixtures.ts"

/** How many animations inside run, counting pseudo-elements. */
const running = (locator: Locator) =>
  locator.evaluate((element) =>
    element.getAnimations({ subtree: true }).filter((animation) =>
      animation.playState === "running"
    ).length
  )

const left = async (locator: Locator) => {
  const box = await locator.boundingBox()

  return box?.x ?? Number.NaN
}

/** Whether the highlight lies over the item, once it has settled. */
const covers = (group: Locator, name: string) =>
  expect.poll(async () => {
    const back = await group.locator(
      "[data-slot=motion-highlight-background][data-shown]"
    ).boundingBox()

    const item = await group.getByRole("button", { name }).boundingBox()

    return back !== null && item !== null
      && Math.abs(back.x - item.x) < 1 && Math.abs(back.y - item.y) < 1
      && Math.abs(back.width - item.width) < 1
  })

test("Marquee: pauses by button, hover and focus, reverses and turns", async ({ page }) => {
  const demo = await openDemo(page, "marquee")
  const marquee = demo.getByRole("region", { name: "Customers" })

  await expect.poll(() => running(marquee)).toBe(2)
  await marquee.hover()
  await expect.poll(() => running(marquee)).toBe(0)
  await page.mouse.move(0, 0)
  await expect.poll(() => running(marquee)).toBe(2)

  await demo.getByRole("button", { name: "Pause" }).click()
  await page.mouse.move(0, 0)
  await expect(demo.getByRole("button", { name: "Play" })).toBeVisible()
  await expect.poll(() => running(marquee)).toBe(0)
  await demo.getByRole("button", { name: "Play" }).click()
  await page.mouse.move(0, 0)
  await expect.poll(() => running(marquee)).toBe(2)

  const item = marquee.getByText("Halyard").first()

  const before = await left(item)
  await expect.poll(() => left(item)).toBeLessThan(before - 5)

  await demo.getByRole("button", { name: "Reverse" }).click()
  await page.mouse.move(0, 0)

  const reversed = await left(item)
  await expect.poll(() => left(item)).toBeGreaterThan(reversed + 5)

  // Focus scrolls a link off the edge into view; leaving puts the loop back.
  await marquee.evaluate((box) => {
    const link = document.createElement("a")

    link.href = "#"
    link.textContent = "Probe"
    box.firstElementChild?.append(link)
    link.focus()
  })
  // WebKit scrolls to the focused link a moment later, and may undo this once.
  await expect(async () => {
    await marquee.evaluate((box) => {
      box.scrollLeft = 100
    })
    await marquee.evaluate(() =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      })
    )
    expect(await marquee.evaluate((box) => box.scrollLeft)).toBe(100)
  }).toPass()
  await marquee.getByRole("link", { name: "Probe" }).blur()
  await expect.poll(() => marquee.evaluate((box) => box.scrollLeft)).toBe(0)
  await marquee.getByRole("link", { name: "Probe" })
    .evaluate((link) => link.remove())

  await demo.getByRole("button", { name: "Vertical" }).click()
  await expect(marquee).toHaveCSS("flex-direction", "column")
  // The copy that closes the loop isn't read again.
  await expect(marquee.locator("[inert]")).toHaveCount(1)
})

test("3D Marquee: the button stops and starts the columns", async ({ page }) => {
  const demo = await openDemo(page, "marquee-3d")
  const wall = demo.locator("[data-slot=marquee-3d]")

  await expect.poll(() => running(wall)).toBe(4)
  await demo.getByRole("button", { name: "Pause" }).click()
  await expect.poll(() => running(wall)).toBe(0)
  await demo.getByRole("button", { name: "Play" }).click()
  await expect.poll(() => running(wall)).toBe(4)
})

test("Pixel Image: reveals once loaded, and replays", async ({ page }) => {
  const demo = await openDemo(page, "pixel-image")

  const picture = demo.getByRole("img", {
    name: "A sailing boat in a harbour at sunset"
  })

  await expect.poll(() => running(picture), { timeout: 15_000 }).toBe(0)
  await expect(picture).toHaveCSS("opacity", "1")
  await demo.getByRole("button", { name: "Replay" }).click()
  await expect.poll(() => running(picture)).toBeGreaterThan(0)
  await expect.poll(() => running(picture), { timeout: 15_000 }).toBe(0)

  // A new picture arrives in pieces too.
  await demo.getByRole("button", { name: "Another picture" }).click()
  await expect.poll(() => running(demo.getByRole("img", { name: /at night/ })))
    .toBeGreaterThan(0)
})

test("Animated Beam: draws between its nodes, and the last source stays", async ({ page }) => {
  const demo = await openDemo(page, "animated-beam")
  const beams = demo.locator("[data-slot=animated-beam]")
  const line = beams.last().locator("path").first()

  await expect(line).toHaveAttribute("d", /^M \d/)
  await expect(beams).toHaveCount(4)

  const wide = await line.getAttribute("d")

  await page.setViewportSize({ width: 390, height: 800 })
  await expect.poll(() => line.getAttribute("d")).not.toBe(wide)

  await demo.getByRole("button", { name: "Mail" }).click()
  await expect(beams).toHaveCount(3)
  await demo.getByRole("button", { name: "Calendar" }).click()
  await demo.getByRole("button", { name: "Files" }).click()
  await expect(demo.getByText("Files is the last source")).toBeVisible()
  await expect(beams).toHaveCount(2)
  await demo.getByRole("button", { name: "Mail" }).click()
  await expect(beams).toHaveCount(3)

  await demo.getByRole("button", { name: "Pause" }).click()
  await expect.poll(() => running(beams.first())).toBe(0)
})

test("Animated Cursor: follows the pointer, marks controls and leaves", async ({ page }) => {
  const demo = await openDemo(page, "animated-cursor")
  const area = demo.locator("[data-slot=animated-cursor]")
  const dot = demo.locator("[data-slot=cursor]")

  await expect(dot).toHaveCSS("opacity", "0")
  await area.hover({ position: { x: 40, y: 50 } })
  await expect(dot).toHaveCSS("opacity", "1")
  await expect(area).toHaveCSS("cursor", "none")

  const areaBox = await area.boundingBox()
  const dotBox = await dot.boundingBox()

  if (areaBox === null || dotBox === null) {
    throw new Error("The area and its dot should be laid out")
  }

  expect(Math.abs(dotBox.x + dotBox.width / 2 - areaBox.x - 40)).toBeLessThan(3)
  expect(Math.abs(dotBox.y + dotBox.height / 2 - areaBox.y - 50))
    .toBeLessThan(3)

  await demo.getByRole("button", { name: "Save this series" }).click()
  await expect(area).toHaveAttribute("data-interactive", "")
  await expect(demo.getByRole("button", { name: "Saved" })).toBeVisible()
  await page.mouse.move(0, 0)
  await expect(dot).toHaveCSS("opacity", "0")
})

test("Animated Testimonials: buttons, wrapping, keys and play", async ({ page }) => {
  const demo = await openDemo(page, "animated-testimonials")
  const active = demo.locator("[data-slot=carousel-item][data-active]")

  await expect(active).toContainText("Ines Varela")
  await expect(demo.getByRole("button", { name: "Pause testimonials" }))
    .toBeVisible()
  await demo.getByRole("button", { name: "Next testimonial" }).click()
  await expect(active).toContainText("Tomasz Bielak")
  // Someone picked a quote, so it stopped moving by itself.
  await expect(demo.getByRole("button", { name: "Play testimonials" }))
    .toBeVisible()

  // The arrow keys page from the quote, one Tab stop before the buttons.
  await page.keyboard.press("Shift+Tab")
  await page.keyboard.press("Shift+Tab")
  await expect(demo.locator("[data-slot=carousel-viewport]")).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(active).toContainText("Adaeze Nwosu")
  await page.keyboard.press("ArrowLeft")
  await expect(active).toContainText("Tomasz Bielak")

  await demo.getByRole("button", { name: "Previous testimonial" }).click()
  await expect(active).toContainText("Ines Varela")
  await demo.getByRole("button", { name: "Previous testimonial" }).click()
  await expect(active).toContainText("Adaeze Nwosu")

  await demo.getByRole("button", { name: "Play testimonials" }).click()
  await expect(demo.getByRole("button", { name: "Pause testimonials" }))
    .toBeVisible()
  await page.mouse.move(0, 0)
  await expect(active).toContainText("Ines Varela", { timeout: 12_000 })
})

test("Animated Tooltip: hover swings, focus shows, Escape hides, two reviewers at most", async ({ page }) => {
  const demo = await openDemo(page, "animated-tooltip")
  const noor = demo.getByRole("button", { name: "Noor Haddad" })
  const tip = page.getByRole("tooltip").filter({ hasText: "Accessibility" })

  await expect(tip).toBeHidden()
  await noor.hover({ position: { x: 4, y: 20 } })
  await expect(tip).toBeVisible()
  await expect(demo.locator("[data-slot=animated-tooltip-item]").first())
    .toHaveAttribute("style", /--animated-tooltip-x: ?-0\.[89]/)
  await page.mouse.move(0, 0)
  await expect(tip).toBeHidden()

  await noor.focus()
  await page.keyboard.press("Shift+Tab")
  await page.keyboard.press("Tab")
  await expect(noor).toBeFocused()
  await expect(tip).toBeVisible()
  await expect(noor).toHaveAccessibleDescription("Noor Haddad Accessibility")
  await page.keyboard.press("Escape")
  await expect(tip).toBeHidden()

  await page.keyboard.press("Enter")
  await expect(demo.getByText("Asked Noor Haddad for a review.")).toBeVisible()
  await demo.getByRole("button", { name: "Leo Marsh" }).click()
  await demo.getByRole("button", { name: "Sofia Lindqvist" }).click()
  await expect(demo.getByText("so Sofia Lindqvist wasn't asked.")).toBeVisible()
  await expect(demo.locator("[aria-pressed=true]")).toHaveCount(2)
  await noor.click()
  await expect(demo.getByText("Noor Haddad is no longer a reviewer."))
    .toBeVisible()
})

test("3D Card: tilts, levels, lifts for the keyboard, and two seats at most", async ({ page }) => {
  const demo = await openDemo(page, "card-3d")
  const body = demo.locator("[data-slot=card-3d-body]")
  const layer = demo.locator("[data-slot=card-3d-item]").first()
  const flat = "matrix(1, 0, 0, 1, 0, 0)"

  await expect(body).toHaveCSS("transform", flat)
  await body.hover({ position: { x: 20, y: 20 } })
  await expect(body).toHaveCSS("transform", /^matrix3d/)
  await expect(layer).toHaveCSS("transform", /^matrix3d.*, 40, 1\)$/)
  await page.mouse.move(0, 0)
  await expect(body).toHaveCSS("transform", flat)

  const reserve = demo.getByRole("button", { name: "Reserve a seat" })

  await reserve.focus()
  await page.keyboard.press("Enter")
  await expect(demo.getByText("1 seat reserved.")).toBeVisible()
  await expect(layer).toHaveCSS("transform", /^matrix3d/)
  await expect(body).toHaveCSS("transform", flat)
  await page.keyboard.press("Enter")
  await page.keyboard.press("Enter")
  await expect(demo.getByText("2 seats each, so that's your lot."))
    .toBeVisible()
  await demo.getByRole("button", { name: "Cancel" }).click()
  await expect(demo.getByText("No seats reserved yet.")).toBeVisible()
})

test("Hello Effect: the button comes once the word is written, and writes it again", async ({ page }) => {
  const demo = await openDemo(page, "hello-effect")
  const again = demo.getByRole("button", { name: "Write it again" })

  // The button is there from the start, faded out and inert until then.
  const waiting = demo.locator("[inert]")

  await expect(waiting).toHaveCount(1)
  await expect(waiting).toHaveCount(0, { timeout: 10_000 })
  await again.click()
  await expect(waiting).toHaveCount(1)
  await expect.poll(() => running(demo.getByRole("img", { name: "hello" })))
    .toBe(1)
  await expect(waiting).toHaveCount(0, { timeout: 10_000 })
})

test("Motion Highlight: rests on the choice, follows pointer and keyboard", async ({ page }) => {
  const demo = await openDemo(page, "motion-highlight")
  const range = demo.getByRole("group", { name: "Range" })
  const settings = demo.getByRole("group", { name: "Settings" })

  await covers(range, "Week").toBe(true)
  await range.getByRole("button", { name: "All time" }).click()
  await covers(range, "All time").toBe(true)

  const shown = settings.locator("[data-shown]")

  await expect(shown).toHaveCount(0)
  await settings.getByRole("button", { name: "Billing" }).hover()
  await covers(settings, "Billing").toBe(true)
  await page.mouse.move(0, 0)
  await expect(shown).toHaveCount(0)

  await range.getByRole("button", { name: "All time" }).focus()
  await page.keyboard.press("Tab")
  await page.keyboard.press("Tab")
  await covers(settings, "Security").toBe(true)

  // Between two items it slides: it isn't hidden on the way.
  const hidden = await settings.evaluateHandle((group) => {
    const seen = { count: 0 }
    const back = group.firstElementChild

    if (back !== null) {
      new MutationObserver((records) => {
        seen.count += records.length
      }).observe(back, { attributeFilter: ["data-shown"] })
    }

    return seen
  })

  await page.keyboard.press("Tab")
  await covers(settings, "Billing").toBe(true)
  // A move leaves the attribute alone; hiding would take it away.
  expect(await settings.locator("[data-shown]").count()).toBe(1)
  expect(await hidden.evaluate(({ count }) => count)).toBe(0)
  await page.keyboard.press("Shift+Tab")
  await covers(settings, "Security").toBe(true)
  await page.keyboard.press("Enter")
  await expect(demo.getByText("All time, Security")).toBeVisible()
  await settings.getByRole("button", { name: "Alerts" }).hover()
  await covers(settings, "Alerts").toBe(true)
  await page.mouse.move(0, 0)
  await covers(settings, "Security").toBe(true)
})

test("3D Pin: focus shows the pin, and the card is one link", async ({ page }) => {
  const demo = await openDemo(page, "pin-3d")
  const card = demo.locator("[data-slot=pin-3d-card]")

  await expect(card).toHaveCSS("transform", "none")
  await demo.getByRole("tab").or(demo.getByRole("link")).first().focus()
  await page.keyboard.press("Shift+Tab")
  await page.keyboard.press("Tab")
  await expect(demo.getByRole("link", { name: "View the walk" })).toBeFocused()
  await expect(card).toHaveCSS("transform", /^matrix3d/)
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/#coast-path$/)
})

test("Anatomy: names stand beside their parts, and a choice picks one out", async ({ page }) => {
  const demo = await openDemo(page, "anatomy")
  const label = demo.locator("[data-anatomy-part=label]")

  await expect(demo.locator("[data-placed]")).toHaveCount(1)
  await expect.poll(async () => {
    const name = await demo.locator("[data-anatomy-for=label]").boundingBox()
    const part = await label.boundingBox()

    return name !== null && part !== null
      && name.x >= part.x + part.width
      && Math.abs(name.y + name.height / 2 - part.y - part.height / 2) < 2
  }).toBe(true)

  const choose = demo.getByRole("button", { name: "label" })

  await choose.click()
  await expect(label).toHaveAttribute("data-active", "")
  await expect(demo.getByText("Names the control")).toBeVisible()
  await choose.click()
  await expect(label).not.toHaveAttribute("data-active")
  await expect(demo.getByText("Choose a part")).toBeVisible()

  // A part drawn later gets its name, as when a box is checked.
  const name = demo.locator("[data-anatomy-for=indicator]")
  const indicator = demo.locator("[data-anatomy-part=indicator]")

  const later = await indicator.evaluateHandle((part) => {
    const parent = part.parentElement

    part.remove()

    return { parent, copy: part.cloneNode(true) }
  })

  await expect(name).toBeHidden()
  await later.evaluate(({ copy, parent }) => parent?.append(copy))
  await expect(name).toBeVisible()
})

test("Float: reads the count, removes a member and keeps the owner", async ({ page }) => {
  const demo = await openDemo(page, "float")

  await demo.getByRole("button", { name: "Notifications, 12 unread" }).click()
  await expect(demo.getByRole("button", { name: "Notifications, 0 unread" }))
    .toBeVisible()
  await expect(demo.getByText("9+")).toHaveCount(0)
  await demo.getByRole("button", { name: "Remove Freya" }).click()
  await expect(demo.getByRole("button", { name: "Remove Freya" })).toHaveCount(
    0
  )
  await demo.getByRole("button", { name: "Remove Yusuf" }).click()
  await expect(demo.getByText("so he stays.")).toBeVisible()
  await expect(demo.getByRole("button", { name: "Remove Yusuf" })).toBeVisible()
})

test("Frame: one form for both panels, with a seat and an email at least", async ({ page }) => {
  const demo = await openDemo(page, "frame")
  const remove = demo.getByRole("button", { name: "Remove a seat" })

  await demo.getByRole("button", { name: "Add a seat" }).click()
  await expect(demo.getByText("$48 a month")).toBeVisible()
  await remove.click()
  await remove.click()
  await remove.click()
  await remove.click()
  await expect(demo.getByText("A plan needs at least one seat.")).toBeVisible()
  await expect(demo.getByText("$12 a month")).toBeVisible()
  await demo.getByLabel("Send invoices to").fill("ada@example.com")
  await demo.getByRole("button", { name: "Save" }).click()
  await expect(demo.getByText("Invoices for 1 seat go to ada@example.com."))
    .toBeVisible()
  await demo.getByLabel("Send invoices to").fill("")

  await demo.getByRole("button", { name: "Add a seat" }).click()
  await demo.getByRole("button", { name: "Save" }).click()
  await expect(demo.getByText("Add an email address")).toBeVisible()
  await demo.getByLabel("Send invoices to").fill("ada@example.com")
  await page.keyboard.press("Enter")
  await expect(demo.getByText("Invoices for 2 seats go to ada@example.com."))
    .toBeVisible()
})

test("iPhone: the side buttons keep their rounded edge right to left", async ({ page }) => {
  const demo = await openDemo(page, "iphone")
  const phone = demo.locator("[data-slot=iphone]")

  await phone.evaluate((element) => element.setAttribute("dir", "rtl"))

  // The left button rounds on its left, away from the body.
  expect(
    await phone.evaluate((element) => [
      getComputedStyle(element, "::before").borderTopRightRadius,
      getComputedStyle(element, "::after").borderTopLeftRadius
    ])
  ).toEqual(["0px", "0px"])
})

test("Aspect Ratio: the box takes the chosen format", async ({ page }) => {
  const demo = await openDemo(page, "aspect-ratio")
  const box = demo.locator("[data-slot=aspect-ratio]")

  for (
    const [name, ratio] of [
      ["1:1", 1],
      ["4:3", 4 / 3],
      ["21:9", 21 / 9]
    ] as const
  ) {
    await demo.getByRole("button", { name }).click()
    await expect.poll(async () => {
      const size = await box.boundingBox()

      return size === null ? 0 : size.width / size.height
    }).toBeCloseTo(ratio, 1)
  }
})

test("Link Overlay: the card is the link, and its buttons aren't", async ({ page }) => {
  const demo = await openDemo(page, "link-overlay")

  await demo.getByRole("button", { name: "Save Walnut lamp" }).click()
  await expect(demo.getByText("Saved for later.")).toBeVisible()

  const add = demo.getByRole("button", { name: "Add to basket" })

  await add.click()
  await add.click()
  await add.click()
  await expect(demo.getByText("Only 2 in stock")).toBeVisible()
  await expect(page).not.toHaveURL(/#walnut-lamp$/)

  // On the picture, which the link covers.
  const card = await demo.locator("[data-slot=card]").boundingBox()

  await page.mouse.click((card?.x ?? 0) + 60, (card?.y ?? 0) + 60)
  await expect(page).toHaveURL(/#walnut-lamp$/)
})

test.describe("reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } })

  test("nothing moves by itself", async ({ page }) => {
    for (
      const name of [
        "marquee",
        "marquee-3d",
        "animated-beam",
        "hello-effect",
        "pixel-image",
        "pin-3d",
        "animated-testimonials"
      ]
    ) {
      const demo = await openDemo(page, name)

      await expect(demo.locator("[data-slot]").first()).toBeAttached()
      await expect.poll(() => running(demo), { message: name }).toBe(0)
    }
  })

  test("Hello Effect still says when it's done, and testimonials wait", async ({ page }) => {
    const hello = await openDemo(page, "hello-effect")

    await expect(hello.locator("[data-slot=hello-effect]")).toBeVisible()
    await expect(hello.locator("[inert]")).toHaveCount(0, { timeout: 2000 })

    const quotes = await openDemo(page, "animated-testimonials")

    await expect(quotes.locator("[data-slot=carousel]")).toBeVisible()
    await expect(quotes.getByRole("button", { name: "Play testimonials" }))
      .toBeVisible()
    await quotes.getByRole("button", { name: "Play testimonials" }).click()
    await expect(quotes.locator("[data-slot=carousel][data-playing]"))
      .toHaveCount(1)
  })

  test("Motion Highlight jumps instead of sliding", async ({ page }) => {
    const demo = await openDemo(page, "motion-highlight")

    await expect(
      demo.getByRole("group", { name: "Range" }).locator("[data-shown]")
    ).toHaveCSS("transition-property", "none")
  })

  test("3D Card and Animated Cursor stay as they were", async ({ page }) => {
    const card = await openDemo(page, "card-3d")
    const body = card.locator("[data-slot=card-3d-body]")

    await body.hover({ position: { x: 20, y: 20 } })
    await expect(card.locator("[data-slot=card-3d]")).toHaveAttribute(
      "style",
      /--card-3d-x/
    )
    await expect(body).toHaveCSS("transform", "none")

    const cursor = await openDemo(page, "animated-cursor")
    const area = cursor.locator("[data-slot=animated-cursor]")

    await area.hover({ position: { x: 40, y: 50 } })
    await expect(area).toHaveAttribute("data-active", "")
    await expect(area).not.toHaveCSS("cursor", "none")
    await expect(cursor.locator("[data-slot=cursor]")).toHaveCSS("opacity", "0")
  })
})
