// Typing into the text fields the Model controls, in Chromium, Firefox and
// WebKit: the caret stays where the person typed when update accepts an edit
// or refuses it, and the native control always shows the Model. Mounts each
// field through the contract harness (example/src/contract-main.ts).
import type { Locator, Page } from "@playwright/test"
import { Schema } from "effect"
import type { Mount } from "../src/contract-main.ts"
import { cases } from "./contract-cases.ts"
import { expect, test } from "./fixtures.ts"

interface Field {
  readonly tag: "ui-autocomplete" | "ui-input" | "ui-textarea" | "ui-otp-input"
  readonly mode: Mount["mode"]
  readonly initial: string
}

const mount = async (page: Page, { initial, mode, tag }: Field) => {
  await page.goto("/contract.html")
  await page.waitForFunction(() => "contract" in globalThis)
  await page.evaluate(
    (config) => globalThis.contract.mount(config),
    {
      tag,
      key: "value",
      html: cases[tag].html,
      initial,
      rewrite: "",
      mode,
      nestedText: tag === "ui-autocomplete"
    } satisfies Mount
  )

  const field = page.getByRole(
    tag === "ui-autocomplete" ? "combobox" : "textbox",
    { name: cases[tag].label }
  )

  await expect(field).toHaveValue(initial)

  return field
}

const decodeModel = Schema.decodeUnknownSync(
  Schema.fromJsonString(Schema.Struct({ value: Schema.String }))
)

const model = async (page: Page) =>
  decodeModel(await page.locator("output").textContent()).value

const caret = (field: Locator) =>
  field.evaluate((el: HTMLInputElement | HTMLTextAreaElement) =>
    el.selectionStart
  )

const caretAt = (field: Locator, at: number) =>
  field.evaluate(
    (el: HTMLInputElement | HTMLTextAreaElement, i) =>
      el.setSelectionRange(i, i),
    at
  )

for (const tag of ["ui-autocomplete", "ui-input", "ui-textarea"] as const) {
  test(`<${tag}>: an accepted edit mid-text keeps the caret after it`, async ({ page }) => {
    const field = await mount(page, { tag, mode: "accept", initial: "" })

    await field.click()
    await page.keyboard.type("hello")
    await expect.poll(() => model(page)).toBe("hello")
    await caretAt(field, 2)
    await page.keyboard.type("X")
    await expect.poll(() => model(page)).toBe("heXllo")
    await expect(field).toHaveValue("heXllo")
    await expect.poll(() => caret(field)).toBe(3)
    await page.keyboard.type("Y")
    await expect.poll(() => model(page)).toBe("heXYllo")
    await expect.poll(() => caret(field)).toBe(4)
  })
}

for (const tag of ["ui-input", "ui-textarea"] as const) {
  test(`<${tag}>: a refused edit mid-text shows the Model and keeps the caret`, async ({ page }) => {
    const field = await mount(page, { tag, mode: "refuse", initial: "hello" })

    await field.click()
    await caretAt(field, 2)
    await page.keyboard.type("X")
    await expect.poll(() => model(page)).toBe("hello")
    await expect(field).toHaveValue("hello")
    await expect.poll(() => caret(field)).toBe(2)
    await page.keyboard.press("Backspace")
    await expect(field).toHaveValue("hello")
    await expect.poll(() => caret(field)).toBe(2)
  })
}

const slots = (page: Page) =>
  page.locator("ui-otp-input-slot").evaluateAll((all) =>
    all.map((slot) => slot.textContent)
  )

test("<ui-otp-input>: typed digits fill the slots the Model holds", async ({ page }) => {
  const field = await mount(page, {
    tag: "ui-otp-input",
    mode: "accept",
    initial: ""
  })

  // The native input sits invisibly over the slots, so focus it directly.
  await field.focus()
  await page.keyboard.type("12")
  await expect.poll(() => model(page)).toBe("12")
  await expect.poll(() => slots(page)).toEqual(["1", "2", "", ""])
  await expect.poll(() => caret(field)).toBe(2)
  await page.keyboard.type("34")
  await expect.poll(() => model(page)).toBe("1234")
  await page.keyboard.press("Backspace")
  await expect.poll(() => model(page)).toBe("123")
  await expect.poll(() => slots(page)).toEqual(["1", "2", "3", ""])
})

test("<ui-otp-input>: a refused digit leaves the slots showing the Model", async ({ page }) => {
  const field = await mount(page, {
    tag: "ui-otp-input",
    mode: "refuse",
    initial: "12"
  })

  await expect.poll(() => slots(page)).toEqual(["1", "2", "", ""])
  await field.focus()
  await page.keyboard.type("3")
  await expect(field).toHaveValue("12")
  await expect.poll(() => model(page)).toBe("12")
  await expect.poll(() => slots(page)).toEqual(["1", "2", "", ""])
})

test("<ui-autocomplete>: typing opens the suggestions, and a choice fills the field", async ({ page }) => {
  const field = await mount(page, {
    tag: "ui-autocomplete",
    mode: "accept",
    initial: ""
  })

  await field.click()
  await page.keyboard.type("an")
  await expect(page.getByRole("option")).toHaveText(["Banana"])
  await page.getByRole("option", { name: "Banana" }).click()
  await expect(field).toHaveValue("Banana")
  await expect.poll(() => model(page)).toBe("Banana")
  await expect(page.getByRole("option")).toBeHidden()
})
