import { expect, open, test } from "./fixtures.ts"

test.describe("the guarantee demo", () => {
  test("update clamps the agent's 9000 to 5000, and the agent reads 5000", async ({ page }) => {
    await open(page, "/")

    await page.getByRole("button", { name: "Ask the agent for 9,000" }).click()

    await expect(page.getByTestId("requested")).toHaveText("9,000")
    await expect(page.getByTestId("accepted")).toHaveText("5,000")
    await expect(page.getByTestId("snapshot")).toHaveText("5,000")
    await expect(page.getByRole("slider", { name: "Transfer amount" }))
      .toHaveValue("5000")
  })

  test("a person pressing End stops at 5000", async ({ page }) => {
    await open(page, "/")

    const slider = page.getByRole("slider", { name: "Transfer amount" })

    await slider.focus()
    await page.keyboard.press("End")

    await expect(page.getByTestId("requested")).toHaveText("10,000")
    await expect(page.getByTestId("accepted")).toHaveText("5,000")
    await expect(slider).toHaveValue("5000")
  })
})

test.describe("the showcase cards", () => {
  test("notifications: each control changes only what update says", async ({ page }) => {
    await open(page, "/")

    const email = page.getByRole("switch", { name: "Email" })
    const mentions = page.getByRole("switch", { name: "Mentions" })

    const digest = page.locator("ui-segmented-control").filter({
      hasText: "weekly"
    })

    const note = page.getByTestId("settings-note")

    const expectState = async (
      [e, m, d]: [boolean, boolean, string],
      text: string
    ) => {
      await expect(email).toHaveAttribute("aria-checked", String(e))
      await expect(mentions).toHaveAttribute("aria-checked", String(m))
      await expect(digest).toHaveJSProperty("value", d)
      await expect(note).toHaveText(text)
    }

    await expectState([true, true, "weekly"], "Try turning email off.")
    await mentions.click()
    await expectState([true, false, "weekly"], "Mentions off.")
    await mentions.click()
    await expectState([true, true, "weekly"], "Mentions on.")
    await email.click()
    await expectState(
      [false, false, "weekly"],
      "Email off, so update turned mentions off too."
    )
    await mentions.click()
    await expectState(
      [false, false, "weekly"],
      "Refused: mentions need email on."
    )
    await email.click()
    await expectState(
      [true, false, "weekly"],
      "Email on. Mentions can be turned on again."
    )
    await digest.getByText("daily", { exact: true }).click()
    await expectState([true, false, "daily"], "Digest: daily.")
    await digest.getByText("never", { exact: true }).click()
    await expectState([true, false, "never"], "Digest: never.")
  })

  test("update keeps an owner on the team", async ({ page }) => {
    await open(page, "/")

    const choose = async (name: string, role: string) => {
      await page.getByRole("combobox", { name: `Role for ${name}` }).click()
      await page.getByRole("option", { name: role, exact: true }).click()
      await expect(page.getByRole("option", { name: "Owner", exact: true }))
        .toHaveCount(0)
    }

    await expect(page.getByText("3 members, 1 owner", { exact: true }))
      .toBeVisible()
    await choose("Omar Haddad", "Owner")
    await expect(page.getByText("3 members, 2 owners", { exact: true }))
      .toBeVisible()
    await choose("Omar Haddad", "Editor")
    await expect(page.getByText("3 members, 1 owner", { exact: true }))
      .toBeVisible()
    await choose("Maya Chen", "Viewer")

    await expect(page.getByText("Refused: the team needs an owner."))
      .toBeVisible()
    await expect(page.getByRole("combobox", { name: "Role for Maya Chen" }))
      .toContainText("Owner")
  })

  test("transfer: update caps the team at 4 and keeps the owner", async ({ page }) => {
    await open(page, "/")

    const card = page.locator("[data-demo='showcase-transfer']")
    const available = card.getByRole("listbox", { name: "Available" })
    const assigned = card.getByRole("listbox", { name: "Assigned" })
    const status = card.getByRole("status")
    const assign = card.getByRole("button", { name: "Assign selected" })
    const remove = card.getByRole("button", { name: "Remove selected" })

    const pick = (name: string) => card.getByRole("option", { name }).click()

    const expectState = async (team: ReadonlyArray<string>, text: string) => {
      await expect(assigned.getByRole("option")).toContainText(team)
      await expect(available.getByRole("option")).toHaveCount(7 - team.length)
      await expect(card.getByTestId("count")).toHaveText(
        `${team.length} of 4 assigned`
      )
      await expect(status).toHaveText(text)
    }

    await expectState(["Ada", "Grace"], "Assign up to 4 people.")
    await pick("Alan Turing")
    await pick("Barbara Liskov")
    await assign.click()
    await expectState(
      ["Ada", "Grace", "Alan", "Barbara"],
      "Assigned Alan Turing and Barbara Liskov."
    )
    await card.getByRole("option", { name: "Edsger Dijkstra" }).focus()
    await page.keyboard.press("Enter")
    await expectState(
      ["Ada", "Grace", "Alan", "Barbara"],
      "Nobody moved: at most 4 people can be assigned, and this would make 5."
    )
    await pick("Ada Lovelace")
    await remove.click()
    await expectState(
      ["Ada", "Grace", "Alan", "Barbara"],
      "Nobody moved: Ada Lovelace is the owner and can't be removed."
    )
    await pick("Ada Lovelace")
    await pick("Grace Hopper")
    await remove.click()
    await expectState(["Ada", "Alan", "Barbara"], "Removed Grace Hopper.")
  })

  test("usage: update caps seats at 25 and storage at the plan", async ({ page }) => {
    await open(page, "/")

    const seats = page.locator("ui-number-input input")
    const seatsNote = page.getByText(/ of 25 seats in use\./)

    await seats.fill("30")
    await seats.press("Enter")
    await expect(seats).toHaveValue("25")
    await expect(seatsNote).toHaveText("25 of 25 seats in use.")
    await page.getByRole("button", { name: "Add a seat" }).click()
    await expect(seats).toHaveValue("25")
    await page.getByRole("button", { name: "Remove a seat" }).click()
    await expect(seats).toHaveValue("24")
    await expect(seatsNote).toHaveText("24 of 25 seats in use.")

    const upload = page.getByRole("button", { name: "Upload 25 GB" })

    for (let i = 0; i < 7; i++) {
      await upload.click()
    }

    await expect(page.getByText("250 GB of 250 GB used")).toBeVisible()
    await page.getByRole("button", { name: "Clear cache" }).click()
    await expect(page.getByText("225 GB of 250 GB used")).toBeVisible()
  })

  test("verify: letters never reach the Model", async ({ page }) => {
    await open(page, "/")

    const otp = page.locator("ui-otp-input")

    await otp.locator("input").first().focus()
    await page.keyboard.type("42a4x24")
    await expect(page.getByText("1 digit to go", { exact: true })).toBeVisible()
    await page.keyboard.type("2")
    await expect(otp).toHaveJSProperty("value", "424242")
  })

  test("booking: update refuses a holiday", async ({ page }) => {
    await open(page, "/")

    const calendar = page.locator("ui-calendar[aria-label='Session day']")

    const day = (value: string) =>
      calendar.locator(`ui-calendar-day[data-value="${value}"]`)

    await day("2026-12-25").click()
    await expect(page.getByText("Refused 2026-12-25: a holiday")).toBeVisible()
    await expect(day("2026-12-25")).not.toHaveAttribute("data-selected")
    await expect(day("2026-12-14")).toHaveAttribute("data-selected")
    await day("2026-12-15").click()
    await expect(page.getByText("Booked: 2026-12-15")).toBeVisible()
    await expect(day("2026-12-15")).toHaveAttribute("data-selected")
  })

  test("payment: update upper-cases the reference", async ({ page }) => {
    await open(page, "/")

    const reference = page.getByRole("textbox", { name: "Reference" })

    await reference.pressSequentially("inv-7")
    await expect(reference).toHaveValue("INV-7")
    await page.getByRole("button", { name: "Review payment" }).click()

    const dialog = page.getByRole("dialog", { name: "Confirm payment" })

    await expect(dialog).toContainText("reference INV-7")
    await dialog.getByRole("button", { name: "Pay" }).click()
    await expect(dialog).toBeHidden()
    await expect(page.getByRole("button", { name: "Paid" })).toBeDisabled()
  })

  test("command palette: update logs the command run", async ({ page }) => {
    await open(page, "/")

    await page.getByRole("option", { name: "Assign to me" }).click()
    await expect(page.getByText(/^Ran: (?!nothing yet)/)).toBeVisible()
  })

  test("update refuses feedback without a rating", async ({ page }) => {
    await open(page, "/")

    const send = page.getByRole("button", { name: "Send feedback" })

    await send.click()
    await expect(page.getByText("Refused: pick a rating first")).toBeVisible()
    await page.getByRole("radio", { name: "4" }).first().check()
    await send.click()
    await expect(page.getByText("Sent: 4 of 5")).toBeVisible()
  })
})

test("the theme toggle switches to dark mode and remembers it", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await open(page, "/")

  const html = page.locator("html")

  await expect(html).not.toHaveClass(/dark/)
  await page.getByRole("button", { name: "Toggle dark mode" }).click()
  await expect(html).toHaveClass(/dark/)
  await page.reload()
  await expect(html).toHaveClass(/dark/)
})

test("⌘K opens search, and Enter goes to the result", async ({ page }) => {
  await open(page, "/")

  await page.keyboard.press("ControlOrMeta+k")

  const dialog = page.getByRole("dialog")

  await expect(dialog).toBeVisible()
  await dialog.getByRole("combobox", { name: "Search documentation" }).fill(
    "slider"
  )
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/\/docs\/components\/slider$/)
  await expect(page.getByRole("heading", { level: 1, name: "Slider" }))
    .toBeVisible()
})

test("the agent prompt button copies the prompt", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await open(page, "/")

  await page.getByRole("button", { name: "Copy prompt for your agent" }).click()

  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible()
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toContain("/llms-full.txt")
  expect(await page.evaluate(() => navigator.clipboard.readText()))
    .toContain("create-widget.md")
})

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test("the menu opens and navigates", async ({ page }) => {
    await open(page, "/")

    await page.getByRole("button", { name: "Toggle Menu" }).click()

    const menu = page.locator("#mobile-nav")

    await expect(menu).toBeVisible()
    await menu.getByRole("link", { name: "Tree" }).click()
    await expect(page).toHaveURL(/\/docs\/components\/tree$/)
  })
})
