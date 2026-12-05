// The Preferences page in Chromium: after every change, each ui-sdk element
// must show exactly what the Effect Model holds.
import type { Locator, Page } from "@playwright/test"
import type { AgentComponent, createAgent } from "@ui-sdk/web/agent"
import { Schema } from "effect"
import assert from "node:assert/strict"
import { PreferencesModel } from "../src/Preferences.ts"
import { expect, inSync, note, test } from "./fixtures.ts"

declare global {
  // prefs-main.ts puts ui-sdk's agent bridge here.
  var agent: ReturnType<typeof createAgent>
}

type Model = typeof PreferencesModel.Type

const decodeModel = Schema.decodeUnknownSync(
  Schema.fromJsonString(PreferencesModel)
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

    return {
      model: q("output", "output").textContent,
      elements: {
        locked: q("ui-checkbox", "ui-checkbox").checked,
        bold: q("main > ui-toggle", "ui-toggle").pressed,
        tab: q("ui-tabs", "ui-tabs").value,
        speed: q("ui-radio-group", "ui-radio-group").value,
        days: [...q("ui-toggle-group", "ui-toggle-group").value],
        share: q("ui-popover", "ui-popover").open,
        fruit: q("ui-combobox", "ui-combobox").value,
        quantity: q("ui-number-input", "ui-number-input").value,
        quantityText: document.querySelector<HTMLInputElement>(
          "ui-number-input-control input"
        )?.value,
        faq: [...q("ui-accordion", "ui-accordion").value],
        notes: document.querySelector<HTMLTextAreaElement>(
          "ui-textarea textarea"
        )?.value
      }
    }
  })

const check = (page: Page, step: string, expect: Partial<Model>) =>
  inSync(step, async () => {
    const { elements, model: raw } = await readPage(page)
    const model = decodeModel(raw)

    assert.partialDeepStrictEqual(model, expect, `${step}: Model`)
    assert.equal(elements.locked, model.locked, `${step}: checkbox drifted`)
    assert.equal(elements.bold, model.bold, `${step}: toggle drifted`)
    assert.equal(elements.tab, model.tab, `${step}: tabs drifted`)
    assert.equal(elements.speed, model.speed, `${step}: radio group drifted`)
    assert.deepEqual(elements.days, model.days, `${step}: toggle group drifted`)
    assert.equal(elements.share, model.share, `${step}: popover drifted`)
    assert.equal(elements.fruit, model.fruit, `${step}: combobox drifted`)
    assert.equal(
      elements.quantity,
      model.quantity,
      `${step}: number input drifted`
    )
    assert.equal(
      elements.quantityText,
      model.quantity === null ? "" : String(model.quantity),
      `${step}: number text drifted`
    )
    assert.deepEqual(elements.faq, model.faq, `${step}: accordion drifted`)
    assert.equal(elements.notes, model.notes, `${step}: textarea drifted`)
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

const caretOf = (field: Locator) =>
  field.evaluate((el: HTMLTextAreaElement) => [el.value, el.selectionStart])

const summary = (components: ReadonlyArray<AgentComponent>) =>
  components.map((c) => c.label ?? c.component)

test("Preferences stays in sync with its Model", async ({ page }) => {
  await page.goto("/preferences.html")
  await expect(page.locator("ui-number-input-control input").first())
    .toBeAttached()

  await check(page, "initial", { tab: "general", quantity: 1 })
  note(
    `agent sees: ${
      JSON.stringify(
        summary(await page.evaluate(() => globalThis.agent.snapshot()))
      )
    }`
  )

  await page.getByRole("button", { name: "Bold" }).click()
  await check(page, "toggle: person presses Bold", { bold: true })

  await page.getByRole("tab", { name: "Advanced" }).click()
  await check(page, "tabs: person picks Advanced", { tab: "advanced" })

  await page.getByRole("radio", { name: "express" }).click()
  await check(page, "radio: person picks express", { speed: "express" })

  await page.getByRole("button", { name: "tue" }).click()
  await check(page, "toggle group: person adds tue", { days: ["mon", "tue"] })
  await page.getByRole("button", { name: "wed" }).click()
  await check(page, "toggle group: a third day is refused", {
    days: ["mon", "tue"]
  })

  await page.getByRole("button", { name: "Share" }).click()
  await check(page, "popover: person opens", { share: true })
  await page.keyboard.press("Escape")
  await check(page, "popover: Escape closes", { share: false })

  const fruit = page.getByRole("combobox", { name: "Fruit" })

  await fruit.click()
  await page.getByRole("option", { name: "banana" }).click()
  await check(page, "combobox: banana is refused", { fruit: null })
  note(
    `combobox text after refusal: ${JSON.stringify(await fruit.inputValue())}`
  )
  await fruit.click()
  await page.getByRole("option", { name: "cherry" }).click()
  await check(page, "combobox: person picks cherry", { fruit: "cherry" })
  note(
    `combobox text after pick: ${JSON.stringify(await fruit.inputValue())}`
  )

  await page.getByRole("button", { name: "Increase" }).click()
  await check(page, "number: person presses Increase", { quantity: 2 })

  const quantity = page.locator("ui-number-input-control input")

  await quantity.fill("15")
  await quantity.press("Enter")
  await check(page, "number: typing 15 is clamped to 10", { quantity: 10 })
  await quantity.press("ArrowUp")
  await check(page, "number: ArrowUp past the stock stays 10", { quantity: 10 })

  await page.getByRole("button", { name: "shipping" }).click()
  await check(page, "accordion: person opens shipping", { faq: ["shipping"] })
  await page.getByRole("button", { name: "returns" }).click()
  await check(page, "accordion: opening returns closes shipping", {
    faq: ["returns"]
  })

  const text = page.getByRole("textbox", { name: "Notes" })

  await text.click()
  await text.pressSequentially("hello world")
  await check(page, "textarea: person types", { notes: "hello world" })
  await text.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(1, 1))
  await text.pressSequentially("X")
  await check(page, "textarea: person types mid-text", {
    notes: "hXello world"
  })
  assert.deepEqual(
    await caretOf(text),
    ["hXello world", 2],
    "textarea caret stays"
  )
  note("textarea: caret stays where the person typed")
  await text.evaluate((el: HTMLTextAreaElement) =>
    el.setSelectionRange(el.value.length, el.value.length)
  )
  await text.pressSequentially("1234567890")
  await check(page, "textarea: past 20 characters is refused", {
    notes: "hXello world12345678"
  })

  // Lock everything, then try as a person and as the agent.
  await page.getByRole("checkbox", { name: "Lock settings" }).click()
  await check(page, "lock: person locks", { locked: true })
  await page.getByRole("button", { name: "Bold" }).click()
  await check(page, "lock: person's Bold is refused", { bold: true })
  await page.getByRole("tab", { name: "General" }).click()
  await check(page, "lock: person's tab is refused", { tab: "advanced" })
  await act(page, { ref: "Sections", action: "setValue", args: ["general"] })
  await check(page, "lock: agent's tab is refused", { tab: "advanced" })
  await act(page, { ref: "Fruit", action: "setValue", args: ["apple"] })
  await check(page, "lock: agent's fruit is refused", { fruit: "cherry" })
  await act(page, {
    ref: "Shipping speed",
    action: "setValue",
    args: ["standard"]
  })
  await check(page, "lock: agent's speed is refused", { speed: "express" })
  await act(page, { ref: "Days", action: "setValue", args: [["wed"]] })
  await check(page, "lock: agent's days are refused", { days: ["mon", "tue"] })
  await act(page, { ref: "Quantity", action: "setValue", args: [3] })
  await check(page, "lock: agent's quantity is refused", { quantity: 10 })
  await act(page, { ref: "Notes", action: "setValue", args: ["agent"] })
  await check(page, "lock: agent's notes are refused", {
    notes: "hXello world12345678"
  })
  await act(page, { ref: "Lock settings", action: "setChecked", args: [false] })
  await check(page, "lock: agent unlocks", { locked: false })
  await act(page, { ref: "Sections", action: "setValue", args: ["general"] })
  await check(page, "agent picks General once unlocked", { tab: "general" })
  await act(page, { ref: "Fruit", action: "setValue", args: ["banana"] })
  await check(page, "agent's banana is refused", { fruit: "cherry" })
  await act(page, { ref: "Quantity", action: "setValue", args: [42] })
  await check(page, "agent's 42 is clamped to 10", { quantity: 10 })
})
