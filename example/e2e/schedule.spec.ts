// The Schedule page in Chromium: calendar, date picker, drawer, carousel,
// command palette and token input. After every change, each element must
// show exactly what the Effect Model holds.
import type { Page } from "@playwright/test"
import type { createAgent } from "@ui-sdk/web/agent"
import { Schema } from "effect"
import assert from "node:assert/strict"
import { ScheduleModel } from "../src/Schedule.ts"
import { expect, inSync, note, test } from "./fixtures.ts"

declare global {
  // schedule-main.ts puts ui-sdk's agent bridge here.
  var agent: ReturnType<typeof createAgent>
}

type Model = typeof ScheduleModel.Type

const decodeModel = Schema.decodeUnknownSync(
  Schema.fromJsonString(ScheduleModel)
)

const readPage = (page: Page) =>
  page.evaluate(() => {
    // oxlint-disable-next-line unicorn/consistent-function-scoping -- runs in the page, so it can't use module scope
    const q = <K extends keyof HTMLElementTagNameMap>(
      selector: string,
      tag: K
    ): HTMLElementTagNameMap[K] => {
      const el = document.querySelector<HTMLElementTagNameMap[K]>(selector)

      if (el?.localName !== tag) {
        throw new Error(`missing <${tag}> at ${selector}`)
      }

      return el
    }

    const calendar = q("main > ui-calendar", "ui-calendar")
    const picker = q("ui-date-picker", "ui-date-picker")
    const carousel = q("ui-carousel", "ui-carousel")

    return {
      model: q("output", "output").textContent,
      elements: {
        day: calendar.value,
        month: calendar.month,
        heading: calendar.querySelector("ui-calendar-heading")?.textContent,
        due: picker.value,
        pickerOpen: picker.open,
        drawerOpen: q("ui-drawer", "ui-drawer").open,
        slide: carousel.page,
        draft: JSON.stringify(q("ui-token-input", "ui-token-input").value)
      }
    }
  })

const check = (page: Page, step: string, expect: Partial<Model>) =>
  inSync(step, async () => {
    const { elements, model: raw } = await readPage(page)
    const model = decodeModel(raw)

    assert.partialDeepStrictEqual(model, expect, `${step}: Model`)
    assert.equal(elements.day, model.day, `${step}: calendar value drifted`)
    assert.equal(elements.month, model.month, `${step}: calendar month drifted`)
    assert.equal(elements.due, model.due, `${step}: date picker value drifted`)
    assert.equal(
      elements.pickerOpen,
      model.pickerOpen,
      `${step}: date picker open drifted`
    )
    assert.equal(
      elements.drawerOpen,
      model.drawerOpen,
      `${step}: drawer drifted`
    )
    assert.equal(elements.slide, model.slide, `${step}: carousel drifted`)
    assert.equal(
      elements.draft,
      JSON.stringify(model.draft),
      `${step}: token input drifted`
    )
  })

interface Step {
  readonly ref: string
  readonly action: string
  readonly args: ReadonlyArray<unknown>
}

const act = (page: Page, step: Step) =>
  page.evaluate(
    ({ action, args, ref }) =>
      globalThis.agent.act({ steps: [{ ref, action, args: [...args] }] }),
    step
  )

const caretIn = (page: Page) =>
  page.getByRole("textbox", { name: "Prompt" }).evaluate(() =>
    getSelection()?.anchorOffset ?? -1
  )

const day = (page: Page, scope: string, value: string) =>
  page.locator(`${scope} ui-calendar-day[data-value="${value}"]`)

// The picker opens on today's month, so move to the day's month first.
const pickerDay = async (page: Page, value: string) => {
  const target = day(page, "ui-date-picker-content", value)
  const shown = page.locator("ui-date-picker-content ui-calendar-day").nth(15)

  for (let i = 0; i < 24 && !(await target.isVisible()); i++) {
    const month = (await shown.getAttribute("data-value"))?.slice(0, 7) ?? ""
    const step = value.slice(0, 7) < month ? "previous" : "next"
    await page.locator(`ui-date-picker-content ui-calendar-${step} button`)
      .click()
  }

  return target
}

test("Schedule stays in sync with its Model", async ({ page }) => {
  await page.goto("/schedule.html")
  await expect(page.locator("main > ui-calendar ui-calendar-day").first())
    .toBeAttached()

  await check(page, "initial", { month: "2026-12", slide: 1 })

  // Calendar
  await day(page, "main > ui-calendar", "2026-12-15").click()
  await check(page, "calendar: person picks the 15th", { day: "2026-12-15" })
  await day(page, "main > ui-calendar", "2026-12-25").click()
  await check(page, "calendar: the holiday is refused", { day: "2026-12-15" })
  await page.locator("main > ui-calendar ui-calendar-next button").click()
  await check(page, "calendar: person shows January", { month: "2027-01" })
  await page.locator("main > ui-calendar ui-calendar-next button").click()
  await check(page, "calendar: February is refused", { month: "2027-01" })
  assert.equal(
    (await readPage(page)).elements.heading,
    "January 2027",
    "calendar heading follows the Model"
  )
  note("calendar: heading still reads January 2027")
  await act(page, { ref: "Day", action: "setValue", args: ["2026-12-25"] })
  await check(page, "calendar: agent's holiday is refused", {
    day: "2026-12-15"
  })
  await act(page, { ref: "Day", action: "setValue", args: ["2027-01-05"] })
  await check(page, "calendar: agent picks January 5th", { day: "2027-01-05" })

  // Date picker
  await page.getByRole("button", { name: "Choose date" }).click()
  await check(page, "date picker: person opens", { pickerOpen: true })
  await (await pickerDay(page, "2026-11-20")).click()
  await check(page, "date picker: a November date is refused", { due: null })

  if (!(await readPage(page)).elements.pickerOpen) {
    await page.getByRole("button", { name: "Choose date" }).click()
  }

  await (await pickerDay(page, "2026-12-10")).click()
  await check(page, "date picker: person picks December 10th", {
    due: "2026-12-10"
  })
  note(
    `date picker text after a pick: ${
      JSON.stringify(
        await page.getByRole("textbox", { name: "Due date" }).inputValue()
      )
    }`
  )

  if ((await readPage(page)).elements.pickerOpen) {
    await page.keyboard.press("Escape")
  }

  await check(page, "date picker: closed", { pickerOpen: false })
  await act(page, { ref: "Due date", action: "setValue", args: ["2026-11-02"] })
  await check(page, "date picker: agent's November date is refused", {
    due: "2026-12-10"
  })

  // Drawer
  await page.getByRole("button", { name: "Filters" }).click()
  await check(page, "drawer: person opens", { drawerOpen: true })
  await page.mouse.click(5, 5)
  await check(page, "drawer: an outside press is refused", { drawerOpen: true })
  await page.keyboard.press("Escape")
  await check(page, "drawer: Escape closes", { drawerOpen: false })
  await page.getByRole("button", { name: "Filters" }).click()
  await page.getByRole("button", { name: "Done" }).click()
  await check(page, "drawer: Done closes", { drawerOpen: false })

  // Carousel (pages count from 1)
  await page.getByRole("button", { name: "Next slide" }).click()
  await check(page, "carousel: person goes to page 2", { slide: 2 })
  await page.getByRole("button", { name: "Next slide" }).click()
  await check(page, "carousel: the locked page 3 is refused", { slide: 2 })
  await page.getByRole("button", { name: "Previous slide" }).click()
  await check(page, "carousel: person goes back to page 1", { slide: 1 })
  await act(page, { ref: "Slides", action: "setPage", args: [3] })
  await check(page, "carousel: agent's page 3 is refused", { slide: 1 })
  await act(page, { ref: "Slides", action: "setPage", args: [2] })
  await check(page, "carousel: agent goes to page 2", { slide: 2 })

  // Command palette: ui-sdk keeps the highlight; the Model records what runs
  await page.getByRole("option", { name: "Rename" }).click()
  await check(page, "command: person runs Rename", { ran: "rename" })
  await page.getByRole("option", { name: "Delete everything" }).click()
  await check(page, "command: Delete everything is refused", { ran: "rename" })

  // Token input
  const editor = page.getByRole("textbox", { name: "Prompt" })

  await editor.click()
  await page.keyboard.press("End")
  await editor.evaluate((el) => {
    const range = document.createRange()

    range.selectNodeContents(el)
    range.collapse(false)
    getSelection()?.removeAllRanges()
    getSelection()?.addRange(range)
  })
  await page.keyboard.type("now")
  await check(page, "token input: person types", { draft: ["Plan now"] })
  await editor.evaluate((el) => {
    const text = el.firstChild

    if (text !== null) {
      getSelection()?.collapse(text, 2)
    }
  })
  await page.keyboard.type("X")
  await check(page, "token input: person types mid-text", {
    draft: ["PlXan now"]
  })
  // token-input.spec.ts asserts the caret (kept since ui-sdk beta.24).
  note(`token input caret after mid-text typing: ${await caretIn(page)}`)
  await page.keyboard.type("!")
  await check(page, "token input: a typed ! is put back", {
    draft: ["PlXan now"]
  })
  const one = ["Ask ", { type: "user", value: "u1", label: "Ana" }, " now"]

  const two = ["Ask ", { type: "user", value: "u1", label: "Ana" }, " and ", {
    type: "user",
    value: "u2",
    label: "Bo"
  }]

  await act(page, { ref: "Prompt", action: "setValue", args: [two] })
  await check(page, "token input: agent's two tokens are refused", {
    draft: ["PlXan now"]
  })
  await act(page, { ref: "Prompt", action: "setValue", args: [one] })
  await check(page, "token input: agent's one token is accepted", {})
  note(
    `token input value after the agent: ${
      (await readPage(page)).elements.draft
    }`
  )
})
