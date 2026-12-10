import type { Locator, Page } from "@playwright/test"
import type { createAgent } from "@ui-sdk/web/agent"
import { expect, inSync, test } from "./fixtures.ts"

declare global {
  var agent: ReturnType<typeof createAgent>
}

const names = {
  ada: "Ada Lovelace",
  alan: "Alan Turing",
  barbara: "Barbara Liskov",
  edsger: "Edsger Dijkstra",
  grace: "Grace Hopper",
  katherine: "Katherine Johnson",
  margaret: "Margaret Hamilton"
}

type Person = keyof typeof names

const everyone: ReadonlyArray<Person> = [
  "ada",
  "alan",
  "barbara",
  "edsger",
  "grace",
  "katherine",
  "margaret"
]

const ownerRefusal = "Ada Lovelace is the owner and can't be removed."

const limitRefusal = "at most 4 people can be assigned, and this would make 5."

const available = (page: Page) =>
  page.getByRole("listbox", { name: "Available" })

const assigned = (page: Page) => page.getByRole("listbox", { name: "Assigned" })

const option = (page: Page, person: Person) =>
  page.getByRole("option", { name: names[person] })

const assign = (page: Page) =>
  page.getByRole("button", { name: "Assign selected" })

const remove = (page: Page) =>
  page.getByRole("button", { name: "Remove selected" })

interface State {
  readonly assigned: ReadonlyArray<Person>
  readonly status: string
  readonly refused?: boolean
  readonly selected?: ReadonlyArray<Person>
}

/** The people a list shows, by key. */
const values = (list: Locator) =>
  list.evaluate((el) =>
    [...el.querySelectorAll("[role=option]")].map((option) =>
      option.getAttribute("value")
    )
  )

/** The element, its ARIA, the Model's view and the agent all show `state`. */
const agrees = (page: Page, step: string, state: State) =>
  inSync(step, async () => {
    const selected = state.selected ?? []
    const left = everyone.filter((person) => !state.assigned.includes(person))

    expect(await values(available(page))).toEqual(left)
    expect(await values(assigned(page))).toEqual(state.assigned)

    for (const person of everyone) {
      await expect(option(page, person)).toHaveAttribute(
        "aria-selected",
        String(selected.includes(person)),
        { timeout: 100 }
      )
    }

    for (const list of [available(page), assigned(page)]) {
      await expect(list.locator("[tabindex='0']")).toHaveCount(1, {
        timeout: 100
      })
    }

    for (
      const [button, on] of [
        [assign(page), selected.some((person) => left.includes(person))],
        [
          remove(page),
          selected.some((person) => state.assigned.includes(person))
        ]
      ] as const
    ) {
      expect(await button.getAttribute("aria-disabled")).toBe(
        on ? null : "true"
      )
    }

    const status = page.getByRole("status")
    expect(await status.textContent()).toBe(state.status)
    expect(await status.getAttribute("data-refused")).toBe(
      state.refused === true ? "" : null
    )
    expect(await page.getByTestId("count").textContent()).toBe(
      `${state.assigned.length} of 4 assigned`
    )

    const snapshot = await page.evaluate(() => globalThis.agent.snapshot())

    await expect(page.locator("transfer-list")).toHaveJSProperty(
      "value",
      state.assigned,
      { timeout: 100 }
    )
    expect(snapshot).toHaveLength(1)
    expect(snapshot[0]).toMatchObject({
      component: "transfer-list",
      label: "Project team",
      value: state.assigned
    })
  })

const act = (
  page: Page,
  ...steps: ReadonlyArray<readonly [action: string, people: unknown]>
) =>
  page.evaluate((steps) =>
    globalThis.agent.act({
      steps: steps.map(([action, people]) => ({
        ref: "Project team",
        action,
        args: [people]
      }))
    }), steps)

const center = async (locator: Locator) => {
  const box = await locator.boundingBox()

  if (box === null) {
    throw new Error("not visible")
  }

  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

const dragTo = async (page: Page, from: Locator, to: Locator) => {
  const start = await center(from)
  const end = await center(to)
  await page.mouse.move(start.x, start.y)
  await page.mouse.down()
  await page.mouse.move(end.x, end.y, { steps: 5 })
}

test.beforeEach(async ({ page }) => {
  await page.goto("/transfer-list.html")
  await agrees(page, "initial", {
    assigned: ["ada", "grace"],
    status: "Assign up to 4 people."
  })
})

test("buttons move the selected people both ways", async ({ browserName, page }) => {
  await option(page, "alan").click()
  await option(page, "edsger").click()
  await agrees(page, "two selected", {
    assigned: ["ada", "grace"],
    status: "Assign up to 4 people.",
    selected: ["alan", "edsger"]
  })

  await assign(page).click()
  await agrees(page, "assigned", {
    assigned: ["ada", "grace", "alan", "edsger"],
    status: "Assigned Alan Turing and Edsger Dijkstra."
  })

  // Safari doesn't focus a button on click.
  if (browserName !== "webkit") {
    await expect(assign(page)).toBeFocused()
  }

  await assign(page).click({ force: true })
  await agrees(page, "pressed with nobody selected", {
    assigned: ["ada", "grace", "alan", "edsger"],
    status: "Assigned Alan Turing and Edsger Dijkstra."
  })

  await option(page, "grace").click()
  await option(page, "edsger").click()
  await option(page, "edsger").click()
  await remove(page).click()
  await agrees(page, "removed", {
    assigned: ["ada", "alan", "edsger"],
    status: "Removed Grace Hopper."
  })
})

test("Shift and a click selects a range", async ({ page }) => {
  await option(page, "alan").click()
  await option(page, "edsger").click({ modifiers: ["Shift"] })
  await agrees(page, "range", {
    assigned: ["ada", "grace"],
    status: "Assign up to 4 people.",
    selected: ["alan", "barbara", "edsger"]
  })
})

test("a refused move says why and keeps the selection", async ({ page }) => {
  for (const person of ["alan", "barbara", "edsger"] as const) {
    await option(page, person).click()
  }

  await assign(page).click()
  await agrees(page, "over the limit", {
    assigned: ["ada", "grace"],
    status: `Nobody moved: ${limitRefusal}`,
    refused: true,
    selected: ["alan", "barbara", "edsger"]
  })

  await option(page, "edsger").click()
  await assign(page).click()
  await agrees(page, "within the limit", {
    assigned: ["ada", "grace", "alan", "barbara"],
    status: "Assigned Alan Turing and Barbara Liskov."
  })

  await option(page, "ada").click()
  await option(page, "grace").click()
  await remove(page).click()
  await agrees(page, "the owner stays, and so does Grace", {
    assigned: ["ada", "grace", "alan", "barbara"],
    status: `Nobody moved: ${ownerRefusal}`,
    refused: true,
    selected: ["ada", "grace"]
  })
})

test("the keyboard selects and moves people, and focus stays close", async ({ browserName, page }) => {
  // Safari skips buttons on Tab unless Option is held.
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab"

  await page.keyboard.press(tab)
  await expect(option(page, "alan")).toBeFocused()
  await page.keyboard.press("ArrowUp")
  await expect(option(page, "alan")).toBeFocused()
  await page.keyboard.press("End")
  await expect(option(page, "margaret")).toBeFocused()
  await page.keyboard.press("Home")
  await page.keyboard.press("ArrowDown")
  await expect(option(page, "barbara")).toBeFocused()

  await page.keyboard.press("Space")
  await page.keyboard.press("Shift+ArrowDown")
  await agrees(page, "extended", {
    assigned: ["ada", "grace"],
    status: "Assign up to 4 people.",
    selected: ["barbara", "edsger"]
  })

  await page.keyboard.press("Enter")
  await agrees(page, "Enter assigns the selected people", {
    assigned: ["ada", "grace", "barbara", "edsger"],
    status: "Assigned Barbara Liskov and Edsger Dijkstra."
  })
  await expect(option(page, "katherine")).toBeFocused()

  await page.keyboard.press("Enter")
  await agrees(page, "Enter on one more is refused", {
    assigned: ["ada", "grace", "barbara", "edsger"],
    status: `Nobody moved: ${limitRefusal}`,
    refused: true
  })
  await expect(option(page, "katherine")).toBeFocused()

  await page.keyboard.press(tab)
  await expect(assign(page)).toBeFocused()
  await page.keyboard.press(tab)
  await expect(remove(page)).toBeFocused()
  await page.keyboard.press(tab)
  await expect(option(page, "ada")).toBeFocused()

  await page.keyboard.press("Enter")
  await agrees(page, "Enter on the owner is refused", {
    assigned: ["ada", "grace", "barbara", "edsger"],
    status: `Nobody moved: ${ownerRefusal}`,
    refused: true
  })
  await expect(option(page, "ada")).toBeFocused()

  await page.keyboard.press("End")
  await page.keyboard.press("Enter")
  await agrees(page, "Enter removes the focused person", {
    assigned: ["ada", "grace", "barbara"],
    status: "Removed Edsger Dijkstra."
  })
  await expect(option(page, "barbara")).toBeFocused()
})

test("typing finds a person, and Ctrl+A selects all, then none", async ({ page }) => {
  await option(page, "alan").focus()
  await page.keyboard.type("ma")
  await expect(option(page, "margaret")).toBeFocused()

  await page.keyboard.press("ControlOrMeta+a")
  await agrees(page, "all", {
    assigned: ["ada", "grace"],
    status: "Assign up to 4 people.",
    selected: ["alan", "barbara", "edsger", "katherine", "margaret"]
  })
  await page.keyboard.press("ControlOrMeta+a")
  await agrees(page, "none", {
    assigned: ["ada", "grace"],
    status: "Assign up to 4 people."
  })

  await option(page, "alan").focus()
  await page.keyboard.type("x")
  await expect(option(page, "alan")).toBeFocused()
})

test("dragging moves the selected people", async ({ page }) => {
  await option(page, "alan").click()
  await option(page, "barbara").click()

  const preview = page.locator("[data-drag-preview]")

  const start = {
    assigned: ["ada", "grace"],
    status: "Assign up to 4 people.",
    selected: ["alan", "barbara"]
  } as const

  await dragTo(page, option(page, "barbara"), assigned(page))
  await expect(preview).toHaveAttribute("data-count", "2")
  await expect(assigned(page)).toHaveAttribute("data-over", "")
  // Text selected by a drag would start the browser's own drag on the next press.
  expect(await page.evaluate(() => getSelection()?.toString())).toBe("")
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(preview).toHaveCount(0)
  await agrees(page, "Escape cancels", start)

  await dragTo(page, option(page, "barbara"), page.getByTestId("count"))
  await page.mouse.up()
  await agrees(page, "a drop outside the list does nothing", start)

  await dragTo(page, option(page, "barbara"), assigned(page))
  await page.mouse.up()
  await expect(preview).toHaveCount(0)
  await agrees(page, "dropped", {
    assigned: ["ada", "grace", "alan", "barbara"],
    status: "Assigned Alan Turing and Barbara Liskov."
  })

  await dragTo(page, option(page, "edsger"), assigned(page))
  await page.mouse.up()
  await agrees(page, "an unselected person drags alone, and is refused", {
    assigned: ["ada", "grace", "alan", "barbara"],
    status: `Nobody moved: ${limitRefusal}`,
    refused: true
  })

  await dragTo(page, option(page, "ada"), available(page))
  await page.mouse.up()
  await agrees(page, "dragging the owner out is refused", {
    assigned: ["ada", "grace", "alan", "barbara"],
    status: `Nobody moved: ${ownerRefusal}`,
    refused: true
  })

  await dragTo(page, option(page, "grace"), available(page))
  await page.mouse.up()
  await agrees(page, "dragged back", {
    assigned: ["ada", "alan", "barbara"],
    status: "Removed Grace Hopper."
  })
})

test("an agent moves people under the same rules, and reads why not", async ({ page }) => {
  const [team] = await page.evaluate(() => globalThis.agent.snapshot())
  expect(team).toMatchObject({
    actions: expect.arrayContaining(["assign", "unassign", "setValue"]),
    items: expect.arrayContaining([
      { value: "ada", label: "Ada Lovelace" },
      { value: "alan", label: "Alan Turing" }
    ])
  })

  expect(
    (await act(page, ["assign", "Alan Turing"], ["assign", ["barbara"]])).ok
  ).toBe(true)
  await agrees(page, "assigned by label and by value", {
    assigned: ["ada", "grace", "alan", "barbara"],
    status: "Assigned Barbara Liskov."
  })

  const limit = await act(page, ["assign", ["edsger"]])
  expect(limit.ok).toBe(false)
  expect(limit.error?.message).toContain(limitRefusal)
  await agrees(page, "over the limit", {
    assigned: ["ada", "grace", "alan", "barbara"],
    status: `Refused the agent's move: ${limitRefusal}`,
    refused: true
  })

  const owner = await act(page, ["unassign", ["ada"]], ["unassign", ["grace"]])
  expect(owner.ok).toBe(false)
  expect(owner.error).toMatchObject({ step: 0 })
  expect(owner.error?.message).toContain(ownerRefusal)
  await agrees(page, "the owner stays, and the next step doesn't run", {
    assigned: ["ada", "grace", "alan", "barbara"],
    status: `Refused the agent's move: ${ownerRefusal}`,
    refused: true
  })

  const nobody = await act(page, ["assign", ["Linus"]])
  expect(nobody.ok).toBe(false)
  expect(nobody.error?.message).toContain(`No "Linus" in the lists.`)

  expect((await act(page, ["setValue", ["ada", "edsger"]])).ok).toBe(true)
  await agrees(page, "replaced the team", {
    assigned: ["ada", "edsger"],
    status:
      "Assigned Edsger Dijkstra. Removed Grace Hopper, Alan Turing, and Barbara Liskov."
  })

  expect((await act(page, ["unassign", ["edsger"]])).ok).toBe(true)
  await agrees(page, "unassigned", {
    assigned: ["ada"],
    status: "Removed Edsger Dijkstra."
  })
})

test("an agent's move drops a person's selection of who left, and keeps their focus", async ({ page }) => {
  await option(page, "alan").click()
  await option(page, "barbara").click()
  await act(page, ["assign", ["barbara"]])
  await agrees(page, "Alan is still selected", {
    assigned: ["ada", "grace", "barbara"],
    status: "Assigned Barbara Liskov.",
    selected: ["alan"]
  })
  await expect(option(page, "edsger")).toBeFocused()
})

test("works without Effect, and focus follows the last person out of a list", async ({ page }) => {
  await page.evaluate(() => {
    document.body.innerHTML = `
      <transfer-list aria-label="Plain">
        <transfer-list-available-label>Off</transfer-list-available-label>
        <transfer-list-available>
          <transfer-list-available-option value="a">A</transfer-list-available-option>
        </transfer-list-available>
        <transfer-list-assigned-label>On</transfer-list-assigned-label>
        <transfer-list-assigned></transfer-list-assigned>
      </transfer-list>`
    document.querySelector("transfer-list")!.addEventListener(
      "valuechange",
      () => {
        const from = document.querySelector("transfer-list-available-option")
        const tag = from === null ? "available" : "assigned"
        document.querySelector("[role=option]")!.remove()
        document.querySelector(`transfer-list-${tag}`)!.innerHTML =
          `<transfer-list-${tag}-option value="a">A</transfer-list-${tag}-option>`
      }
    )
  })

  const person = page.getByRole("option", { name: "A" })
  await person.focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("listbox", { name: "On" }).getByRole("option"))
    .toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("listbox", { name: "Off" }).getByRole("option"))
    .toBeFocused()
})
