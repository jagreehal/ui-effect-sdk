import { expect, openDemo, test } from "./fixtures.ts"

test.use({
  hasTouch: true,
  isMobile: true,
  viewport: { width: 390, height: 800 }
})

for (
  const name of ["input", "calendar", "native-select", "code-editor", "sandbox"]
) {
  test(`${name}: its fields are 16px, so a phone keeps its zoom`, async ({ page }) => {
    const demo = await openDemo(page, name)
    const fields = demo.locator("input, textarea, select")

    await expect(fields.first()).toBeVisible()

    for (const field of await fields.all()) {
      await expect(field).toHaveCSS("font-size", "16px")
    }
  })
}

for (
  const [name, control] of [
    ["list", "button[aria-label^=Move]"],
    ["trace", "ui-collapsible-trigger button"],
    ["tags-input", "button[aria-label^=Remove]"]
  ] as const
) {
  test(`${name}: a tap just outside a small control still hits it`, async ({ page }) => {
    const target = (await openDemo(page, name)).locator(control).first()

    await target.scrollIntoViewIfNeeded()

    const hit = await target.evaluate((element) => {
      const { left, top, width } = element.getBoundingClientRect()

      return element.contains(
        document.elementFromPoint(left + width / 2, top - 1.5)
      )
    })

    expect(hit).toBe(true)
  })
}

test("popover: it grows from its trigger", async ({ page }) => {
  const demo = await openDemo(page, "popover")

  await demo.getByRole("button").first().click()

  const popup = page.locator("ui-popover-content")

  await expect(popup).toBeVisible()
  // It opens below, so it grows from its top edge.
  await expect(popup).toHaveCSS("transform-origin", /px 0px$|px -\d/)
})

test("command: a shortcut opens the palette at once", async ({ page }) => {
  await openDemo(page, "command")
  await page.keyboard.press("ControlOrMeta+j")

  await expect(page.locator("ui-dialog-content"))
    .toHaveCSS("transition-property", "none")
  await expect(page.locator("ui-dialog-backdrop"))
    .toHaveCSS("transition-property", "none")
})

test("questionnaire: an error leaves Next where it is", async ({ page }) => {
  const demo = await openDemo(page, "questionnaire")
  const next = demo.getByRole("button", { name: "Next" })

  const top = async () =>
    Math.round((await next.boundingBox())?.y ?? Number.NaN)

  const before = await top()

  await next.click()
  await expect(demo.getByRole("alert")).toBeVisible()
  expect(await top()).toBe(before)
})

test("pagination: Next stays under the pointer from page to page", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 900 })

  const demo = await openDemo(page, "pagination")

  const next = demo.getByRole("button", { name: "Go to next page" }).first()
  const before = await next.boundingBox()

  for (let n = 3; n <= 12; n++) {
    await next.click()
    await expect(demo.getByRole("button", { name: `Page ${n}`, exact: true }))
      .toHaveAttribute("aria-current", "page")
    expect((await next.boundingBox())?.x).toBeCloseTo(before?.x ?? 0, 0)
  }
})

for (
  const [name, part] of [
    ["dialog", "ui-dialog-content"],
    ["dropdown-menu", "ui-menu-content"],
    ["tooltip", "ui-tooltip-content"],
    ["trace", "ui-collapsible:not([open]) > ui-collapsible-panel"]
  ] as const
) {
  test(`${name}: closed parts stay closed before the script runs`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL: baseURL ?? "",
      javaScriptEnabled: false
    })

    const page = await context.newPage()

    await page.goto(`/docs/gallery/${name}`)
    await expect(page.locator(part).first()).toBeAttached()
    await expect(page.locator(part).first()).toBeHidden()
    await context.close()
  })
}
