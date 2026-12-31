// Drives the real page in Chromium and checks, after every change, that each
// ui-sdk element shows exactly what the Effect Model holds: no drift, whether
// a person or the agent asked, and whether update accepted, refused or rewrote it.
import type { Locator, Page } from "@playwright/test"
import type { AgentComponent, createAgent } from "@ui-sdk/web/agent"
import { Schema } from "effect"
import assert from "node:assert/strict"
import { PaymentModel } from "../src/Payment.ts"
import { expect, inSync, note, test } from "./fixtures.ts"

declare global {
  // main.ts puts ui-sdk's agent bridge here.
  var agent: ReturnType<typeof createAgent>
}

type Model = typeof PaymentModel.Type

const decodeModel = Schema.decodeUnknownSync(
  Schema.fromJsonString(PaymentModel)
)

// What each ui-sdk element itself holds, read from its live properties.
const readPage = (page: Page) =>
  page.evaluate(() => {
    // oxlint-disable-next-line unicorn/consistent-function-scoping -- runs in the page, so it can't use module scope
    const q = <K extends keyof HTMLElementTagNameMap>(
      tag: K
    ): HTMLElementTagNameMap[K] => {
      const el = document.querySelector(tag)

      if (el === null) {
        throw new Error(`missing <${tag}>`)
      }

      return el
    }

    return {
      model: q("output").textContent,
      elements: {
        currency: q("ui-select").value,
        usdAllowed: q("ui-switch").checked,
        amount: q("ui-slider").value,
        reference: q("ui-input").value,
        referenceText: document.querySelector<HTMLInputElement>(
          "ui-input input"
        )?.value,
        reviewing: q("ui-dialog").open,
        trigger: document.querySelector("ui-select-trigger button")?.textContent
          .trim()
      }
    }
  })

const summary = (components: ReadonlyArray<AgentComponent>) =>
  components.map((c) => [c.label, c["value"] ?? c["checked"] ?? c["open"]])

const check = (page: Page, step: string, expect: Partial<Model>) =>
  inSync(step, async () => {
    const { elements, model: raw } = await readPage(page)
    const model = decodeModel(raw)

    assert.partialDeepStrictEqual(model, expect, `${step}: Model`)
    assert.equal(elements.currency, model.currency, `${step}: select drifted`)
    assert.equal(
      elements.trigger,
      model.currency,
      `${step}: trigger text drifted`
    )
    assert.equal(
      elements.usdAllowed,
      model.usdAllowed,
      `${step}: switch drifted`
    )
    assert.equal(elements.amount, model.amount, `${step}: slider drifted`)
    assert.equal(elements.reference, model.reference, `${step}: input drifted`)
    assert.equal(
      elements.referenceText,
      model.reference,
      `${step}: native input drifted`
    )
    assert.equal(
      elements.reviewing,
      model.status === "reviewing",
      `${step}: dialog drifted`
    )
  })

interface Step {
  readonly ref: string
  readonly action: string
  readonly args: ReadonlyArray<unknown>
}

// The agent acts through ui-sdk's bridge, as an assistant would.
const act = (page: Page, step: Step) =>
  page.evaluate(
    ({ action, args, ref }) =>
      globalThis.agent.act({ steps: [{ ref, action, args: [...args] }] }),
    step
  )

const caretOf = (input: Locator) =>
  input.evaluate((el: HTMLInputElement) => [el.value, el.selectionStart])

const pick = async (page: Page, option: string) => {
  await page.getByRole("combobox", { name: "Payment currency" }).click()
  await page.getByRole("option", { name: option, exact: true }).click()
}

for (const path of ["/", "/ssr.html"]) {
  test(`Payment stays in sync with its Model at ${path}`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator("ui-select-trigger button").first())
      .toBeAttached()

    await check(page, "initial", { currency: "GBP", amount: 1000 })

    // Hydration adopts the server's nodes rather than building a second set.
    const counts = await page.evaluate(() =>
      ["ui-select", "ui-switch", "ui-slider", "ui-input", "ui-dialog"].map((
        tag
      ) => document.querySelectorAll(tag).length)
    )

    assert.deepEqual(counts, [1, 1, 1, 1, 1], "one of each element")
    note("one of each element on the page")

    // Select
    await pick(page, "EUR")
    await check(page, "person picks EUR: accepted", { currency: "EUR" })
    await pick(page, "USD")
    await check(page, "person picks USD while not allowed: refused", {
      currency: "EUR"
    })
    assert.equal(
      await page.getByRole("listbox").isVisible(),
      false,
      "listbox closed after refused pick"
    )
    await page.getByRole("switch", { name: "Allow USD" }).click()
    await check(page, "person turns on Allow USD", { usdAllowed: true })
    await pick(page, "USD")
    await check(page, "person picks USD: accepted", { currency: "USD" })
    await page.getByRole("switch", { name: "Allow USD" }).click()
    await check(
      page,
      "person turns off Allow USD: update also moves USD to GBP",
      { usdAllowed: false, currency: "GBP" }
    )

    // Agent
    note(
      `agent snapshot: ${
        JSON.stringify(
          summary(await page.evaluate(() => globalThis.agent.snapshot()))
        )
      }`
    )
    await act(page, {
      ref: "Payment currency",
      action: "setValue",
      args: ["EUR"]
    })
    await check(page, "agent sets EUR: accepted", { currency: "EUR" })
    await act(page, {
      ref: "Payment currency",
      action: "setValue",
      args: ["USD"]
    })
    await check(page, "agent sets USD while not allowed: refused", {
      currency: "EUR"
    })
    await act(page, { ref: "Amount", action: "setValue", args: [9000] })
    await check(page, "agent sets amount 9000: clamped to 5000", {
      amount: 5000
    })

    const after = await page.evaluate(() => globalThis.agent.snapshot())

    assert.equal(
      after.find((c) => c.label === "Payment currency")?.["value"],
      "EUR",
      "agent's snapshot matches the Model"
    )
    note("agent snapshot after refusal reads the Model's value")

    // Slider, keyboard
    await page.getByRole("slider", { name: "Amount" }).focus()
    await page.keyboard.press("Home")
    await check(page, "person presses Home on slider", { amount: 0 })
    await page.keyboard.press("End")
    await check(page, "person presses End: 10000 clamped to 5000", {
      amount: 5000
    })

    // Slider, pointer drag
    const track = await page.locator("ui-slider-track").boundingBox()

    assert.ok(track)

    const at = (fraction: number) =>
      [track.x + track.width * fraction, track.y + track.height / 2] as const

    await page.mouse.move(...at(0.1))
    await page.mouse.down()
    await page.mouse.move(...at(0.3), { steps: 5 })
    await check(page, "person drags slider to ~30%", { amount: 3000 })
    await page.mouse.move(...at(0.95), { steps: 5 })
    await page.mouse.up()
    await check(page, "person drags past the limit: clamped", { amount: 5000 })

    // Input
    const input = page.getByRole("textbox", { name: "Reference" })

    await input.click()
    await input.pressSequentially("abc")
    await check(page, "person types abc: rewritten to ABC", {
      reference: "ABC"
    })
    await page.keyboard.press("ArrowLeft")
    await input.pressSequentially("x")
    await check(page, "person types x mid-text: rewritten", {
      reference: "ABXC"
    })
    assert.deepEqual(
      await caretOf(input),
      ["ABXC", 3],
      "caret stays after the typed x"
    )
    note("caret stays where the person typed after a rewrite")
    await page.keyboard.press("ArrowLeft")
    await input.pressSequentially("Y")
    await check(page, "person types Y mid-text: accepted unchanged", {
      reference: "ABYXC"
    })
    assert.deepEqual(
      await caretOf(input),
      ["ABYXC", 3],
      "caret stays after the typed Y"
    )
    note("caret stays where the person typed after an accepted edit")
    await input.press("End")
    await input.pressSequentially("1234")
    await check(page, "person types past 8 characters: refused", {
      reference: "ABYXC123"
    })
    assert.deepEqual(
      await caretOf(input),
      ["ABYXC123", 8],
      "caret stays at the end after a refusal"
    )
    await act(page, { ref: "Reference", action: "setValue", args: ["agent-1"] })
    await check(page, "agent sets reference: rewritten to upper case", {
      reference: "AGENT-1"
    })
    await act(page, {
      ref: "Reference",
      action: "setValue",
      args: ["much-too-long"]
    })
    await check(page, "agent sets a too-long reference: refused", {
      reference: "AGENT-1"
    })

    // Dialog
    await page.getByRole("button", { name: "Review payment" }).click()
    await check(page, "person opens review", { status: "reviewing" })
    await page.keyboard.press("Escape")
    await check(page, "person presses Escape", { status: "editing" })
    await page.getByRole("button", { name: "Review payment" }).click()
    await page.getByRole("button", { name: "Pay", exact: true }).click()
    await check(page, "person pays: dialog closed by the Model", {
      status: "paid"
    })
    // Paid locks the terms, for a person and for the agent.
    const locked = decodeModel((await readPage(page)).model)

    await expect(page.getByRole("combobox", { name: "Payment currency" }))
      .toBeDisabled()
    await expect(page.getByRole("switch", { name: "Allow USD" }))
      .toBeDisabled()
    await expect(page.getByRole("slider", { name: "Amount" })).toBeDisabled()
    await expect(input).toBeDisabled()
    await expect(page.getByRole("button", { name: "Review payment" }))
      .toBeDisabled()

    for (
      const step of [
        { ref: "Payment currency", action: "setValue", args: ["GBP"] },
        { ref: "Allow USD", action: "setChecked", args: [true] },
        { ref: "Amount", action: "setValue", args: [100] },
        { ref: "Reference", action: "setValue", args: ["late"] },
        { ref: "Review payment", action: "setOpen", args: [true] }
      ]
    ) {
      const result = await act(page, step)

      // The control is found but disabled, not missing.
      assert.match(result.error?.message ?? "", /takes no set/, step.ref)
      await check(page, `agent sets ${step.ref} once paid: refused`, locked)
    }
  })
}
