// Two bound elements that share an event path: a Combobox in a Dialog, a
// Select in a Popover, a Menu in a Drawer, a Number Input in Tabs and a Switch
// in an Accordion (example/src/Combos.ts), and a Token Input with a Trigger
// Menu inside (example/src/token-input.ts). Each key's update refuses or
// rewrites some changes; the other element must keep working, Escape must
// close only the innermost overlay, focus must go back to what opened it, and
// the agent must be able to drive both. Runs in Chromium, Firefox and WebKit.
import type { Page } from "@playwright/test"
import type { createAgent } from "@ui-sdk/web/agent"
import { Schema } from "effect"
import assert from "node:assert/strict"
import { CombosModel } from "../src/Combos.ts"
import { expect, inSync, note, test } from "./fixtures.ts"

declare global {
  // combos-main.ts puts ui-sdk's agent bridge here.
  var agent: ReturnType<typeof createAgent>
}

type Model = typeof CombosModel.Type

const decodeModel = Schema.decodeUnknownSync(
  Schema.fromJsonString(CombosModel)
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
        dialogOpen: q("ui-dialog", "ui-dialog").open,
        fruit: q("ui-combobox", "ui-combobox").value,
        popoverOpen: q("ui-popover", "ui-popover").open,
        currency: q("ui-select", "ui-select").value,
        drawerOpen: q("ui-drawer", "ui-drawer").open,
        menuOpen: q("ui-menu", "ui-menu").open,
        grid: q("ui-menu-checkbox-item[value=grid]", "ui-menu-checkbox-item")
          .checked,
        wrap: q("ui-menu-checkbox-item[value=wrap]", "ui-menu-checkbox-item")
          .checked,
        tab: q("ui-tabs", "ui-tabs").value,
        quantity: q("ui-number-input", "ui-number-input").value,
        faq: [...q("ui-accordion", "ui-accordion").value],
        email: q("ui-switch[aria-label='Email alerts']", "ui-switch").checked,
        sms: q("ui-switch[aria-label='Text alerts']", "ui-switch").checked
      }
    }
  })

/** Retries until the Model holds `expected` and every element shows the Model. */
const check = (page: Page, step: string, expected: Partial<Model>) =>
  inSync(step, async () => {
    const { elements, model: raw } = await readPage(page)
    const model = decodeModel(raw)

    assert.partialDeepStrictEqual(model, expected, `${step}: Model`)
    // The page reads every key of the Model from its element.
    assert.deepEqual(elements, model, `${step}: an element drifted`)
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

/** The popup is on top: the point at its middle hits it, not the overlay under it. */
const onTop = (page: Page, selector: string) =>
  expect.poll(() =>
    page.locator(selector).evaluate((el) => {
      const box = el.getBoundingClientRect()

      const hit = document.elementFromPoint(
        box.x + box.width / 2,
        box.y + box.height / 2
      )

      return hit !== null && el.contains(hit)
    })
  ).toBe(true)

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true })

const combos = test.extend({
  page: async ({ page }, use) => {
    await page.goto("/combos.html")
    await expect(page.locator("ui-number-input-control input")).toBeAttached()
    await check(page, "initial", { fruit: null, quantity: 1 })
    await use(page)
  }
})

combos("Combobox in a Dialog", async ({ page }) => {
  const input = page.getByRole("combobox", { name: "Fruit" })

  await button(page, "Choose fruit").click()
  await check(page, "person opens the dialog", { dialogOpen: true })
  await expect(input).toBeVisible()
  await page.keyboard.press("Escape")
  await check(page, "Escape before a fruit is chosen: closing refused", {
    dialogOpen: true
  })

  await input.click()
  await input.fill("ban")
  await onTop(page, "ui-combobox-content")
  await page.getByRole("option", { name: "banana" }).click()
  await check(page, "banana: refused, the dialog stays open", {
    fruit: null,
    dialogOpen: true
  })

  await input.fill("")
  await input.press("ArrowDown")
  await expect(page.getByRole("listbox")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("listbox")).toBeHidden()
  await check(page, "Escape closes only the list", { dialogOpen: true })

  await input.press("ArrowDown")
  await page.getByRole("option", { name: "apple" }).click()
  await check(page, "apple: accepted, the dialog stays open", {
    fruit: "apple",
    dialogOpen: true
  })

  await page.keyboard.press("Escape")
  await check(page, "Escape after a fruit is chosen: the dialog closes", {
    dialogOpen: false
  })
  await expect(button(page, "Choose fruit")).toBeFocused()

  await act(page, { ref: "Choose fruit", action: "setOpen", args: [true] })
  await check(page, "agent opens the dialog", { dialogOpen: true })
  await act(page, { ref: "Fruit", action: "setValue", args: ["banana"] })
  await check(page, "agent's banana: refused", { fruit: "apple" })
  await act(page, { ref: "Fruit", action: "setValue", args: ["cherry"] })
  await check(page, "agent picks cherry", { fruit: "cherry" })
  // An open dialog goes by its title.
  await act(page, { ref: "Fruit order", action: "setOpen", args: [false] })
  await check(page, "agent closes the dialog", { dialogOpen: false })
})

combos("Select in a Popover", async ({ page }) => {
  const trigger = page.getByRole("combobox", { name: "Currency" })

  const pick = async (option: string) => {
    await trigger.click()
    await onTop(page, "ui-select-content")
    await page.getByRole("option", { name: option, exact: true }).click()
  }

  await button(page, "Payment options").click()
  await check(page, "person opens the popover", { popoverOpen: true })
  await page.keyboard.press("Escape")
  await check(page, "Escape before a currency is chosen: closing refused", {
    popoverOpen: true
  })

  await pick("USD")
  await check(page, "USD: refused, the popover stays open", {
    currency: null,
    popoverOpen: true
  })
  await expect(page.getByRole("listbox")).toBeHidden()

  await trigger.click()
  await expect(page.getByRole("listbox")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("listbox")).toBeHidden()
  await check(page, "Escape closes only the list", { popoverOpen: true })

  await pick("EUR")
  await check(page, "EUR: accepted, the popover stays open", {
    currency: "EUR",
    popoverOpen: true
  })

  await page.keyboard.press("Escape")
  await check(page, "Escape after a currency is chosen: the popover closes", {
    popoverOpen: false
  })
  await expect(button(page, "Payment options")).toBeFocused()

  await act(page, { ref: "Payment options", action: "setOpen", args: [true] })
  await check(page, "agent opens the popover", { popoverOpen: true })
  await act(page, { ref: "Currency", action: "setValue", args: ["USD"] })
  await check(page, "agent's USD: refused", { currency: "EUR" })
  await act(page, { ref: "Currency", action: "setValue", args: ["GBP"] })
  await check(page, "agent picks GBP", { currency: "GBP" })
  await act(page, { ref: "Payment options", action: "setOpen", args: [false] })
  await check(page, "agent closes the popover", { popoverOpen: false })
})

combos(
  "Escape in a Select's list in a Popover gives focus back to the Select",
  async ({ page }) => {
    const trigger = page.getByRole("combobox", { name: "Currency" })

    await button(page, "Payment options").click()
    await expect(trigger).toBeFocused()
    await trigger.click()
    // A person's Escape after focus settles. The early Escape is asserted
    // exactly in the next test, which fails once ui-sdk fixes WebKit's race.
    await expect.poll(() =>
      page.evaluate(() => document.activeElement?.closest("ui-select") !== null)
    ).toBe(true)
    await page.keyboard.press("Escape")
    await expect(page.getByRole("listbox")).toBeHidden()
    await check(page, "Escape closes only the list", { popoverOpen: true })
    await expect(trigger).toBeFocused()
  }
)

// WebKit only: on mousedown WebKit focuses the popover's
// content instead of the button, and the Select moves focus a task later. An
// Escape in between leaves focus on the popover. The page sends Escape in a
// microtask right after that first focus (or after the click, where the
// trigger keeps focus), so it always lands in the window. When this fails in
// WebKit, expect the trigger focused in every browser.
combos(
  "an Escape right after the click: the list closes, and focus is the browser's known outcome",
  async ({ browserName, page }) => {
    const trigger = page.getByRole("combobox", { name: "Currency" })

    await button(page, "Payment options").click()
    await expect(trigger).toBeFocused()
    await page.evaluate(() => {
      const root = document.documentElement

      const escape = (when: string) => {
        if (root.dataset.earlyEscape !== undefined) {
          return
        }

        root.dataset.earlyEscape = when
        queueMicrotask(() => {
          const target = document.activeElement ?? document.body

          root.dataset.earlyEscapeTarget = target.localName
          target.dispatchEvent(
            new KeyboardEvent("keydown", {
              key: "Escape",
              bubbles: true,
              cancelable: true,
              composed: true
            })
          )
        })
      }

      document.addEventListener("mousedown", () => {
        document.addEventListener("focusin", () => escape("focusin"), {
          once: true,
          capture: true
        })
      }, { once: true, capture: true })
      document.addEventListener("click", () => escape("click"), {
        once: true,
        capture: true
      })
    })
    await trigger.click()

    const root = page.locator("html")

    await expect(root).toHaveAttribute("data-early-escape")
    await expect(page.getByRole("listbox")).toBeHidden()
    await check(page, "early Escape closes only the list", {
      popoverOpen: true
    })

    if (browserName === "webkit" && process.platform !== "darwin") {
      // Measured on macOS only; on other systems record what WebKit does.
      note(
        `WebKit on ${process.platform}: focus on ${await page.evaluate(() =>
          document.activeElement?.localName ?? "none"
        )}`
      )
    } else if (browserName === "webkit") {
      await expect(root).toHaveAttribute("data-early-escape", "focusin")
      await expect(root).toHaveAttribute(
        "data-early-escape-target",
        "ui-popover-content"
      )
      await expect(
        page.locator("ui-popover-content"),
        "ui-sdk's WebKit focus race: if focus is now on the trigger, it's fixed"
      ).toBeFocused()
    } else {
      await expect(trigger).toBeFocused()
    }
  }
)

combos("Menu in a Drawer", async ({ page }) => {
  const view = button(page, "View")

  const openMenu = async () => {
    if (!(await page.getByRole("menu").isVisible())) {
      await view.click()
    }

    await expect(page.getByRole("menu")).toBeVisible()
  }

  await button(page, "Filters").click()
  await check(page, "person opens the drawer", { drawerOpen: true })

  await openMenu()
  await check(page, "person opens the menu", { menuOpen: true })
  await onTop(page, "ui-menu-content")
  await page.getByRole("menuitemcheckbox", { name: "Grid" }).click()
  await check(page, "Grid: accepted", { grid: true, drawerOpen: true })
  await openMenu()
  await page.getByRole("menuitemcheckbox", { name: "Word wrap" }).click()
  await check(page, "Word wrap: refused, the drawer stays open", {
    wrap: false,
    drawerOpen: true
  })

  await openMenu()
  await page.keyboard.press("Escape")
  await check(page, "Escape closes only the menu", {
    menuOpen: false,
    drawerOpen: true
  })
  await expect(view).toBeFocused()

  await openMenu()
  await page.mouse.click(5, 5)
  await check(
    page,
    "a press outside both: the menu closes, the drawer refuses",
    {
      menuOpen: false,
      drawerOpen: true
    }
  )
  await openMenu()
  await check(page, "the menu opens again", { menuOpen: true })
  await page.keyboard.press("Escape")
  await check(page, "Escape closes the menu", { menuOpen: false })

  await page.keyboard.press("Escape")
  await check(page, "Escape again closes the drawer", { drawerOpen: false })
  await expect(button(page, "Filters")).toBeFocused()

  await act(page, { ref: "Filters", action: "setOpen", args: [true] })
  await check(page, "agent opens the drawer", { drawerOpen: true })
  await act(page, { ref: "View", action: "setOpen", args: [true] })
  await check(page, "agent opens the menu", { menuOpen: true })
  await act(page, { ref: "View", action: "setOpen", args: [false] })
  await check(page, "agent closes the menu", { menuOpen: false })
  await act(page, { ref: "Filters", action: "setOpen", args: [false] })
  await check(page, "agent closes the drawer", { drawerOpen: false })
})

combos("Number Input in Tabs", async ({ page }) => {
  const quantity = page.getByRole("textbox", { name: "Quantity" })

  await quantity.click()
  await quantity.press("ArrowUp")
  await check(page, "ArrowUp in the number input", { quantity: 2 })

  // Home and End are the number input's own: they go to the minimum and maximum.
  await quantity.press("ArrowRight")
  await quantity.press("ArrowLeft")

  await check(page, "arrow keys in the number input don't change the tab", {
    tab: "general",
    quantity: 2
  })

  await quantity.fill("99")
  await quantity.press("Enter")
  await check(page, "99: clamped to 10", { quantity: 10 })

  await page.getByRole("tab", { name: "billing" }).click()
  await check(page, "billing: refused", { tab: "general" })
  await expect(quantity).toHaveValue("10")
  await button(page, "Increase").click()
  await check(page, "+ at the limit stays clamped", { quantity: 10 })

  await act(page, { ref: "Quantity", action: "setValue", args: [4] })
  await check(page, "agent sets 4", { quantity: 4 })
  await act(page, { ref: "Sections", action: "setValue", args: ["billing"] })
  await check(page, "agent's billing: refused", { tab: "general" })
  await expect(quantity).toHaveValue("4")
})

combos("Switch in an Accordion", async ({ page }) => {
  const email = page.getByRole("switch", { name: "Email alerts" })

  await button(page, "Alerts").click()
  await check(page, "person opens Alerts", { faq: ["alerts"] })

  await email.focus()
  await page.keyboard.press("Space")
  await check(page, "Space on the switch: only the switch changes", {
    email: true,
    faq: ["alerts"]
  })
  await page.keyboard.press("Enter")
  await check(page, "Enter on the switch leaves the accordion alone", {
    faq: ["alerts"]
  })

  await page.getByRole("switch", { name: "Text alerts" }).click()
  await check(page, "text alerts: refused, Alerts stays open", {
    sms: false,
    faq: ["alerts"]
  })

  await button(page, "Privacy").click()
  await check(page, "Privacy: rewritten to one section", { faq: ["privacy"] })

  await act(page, { ref: "Email alerts", action: "setChecked", args: [false] })
  await check(page, "agent turns email off inside a closed section", {
    email: false
  })
  await act(page, {
    ref: "Notifications",
    action: "setValue",
    args: [["alerts", "privacy"]]
  })
  await check(page, "agent opens both: rewritten to the new one", {
    faq: ["alerts"]
  })
})

// The Token Input with a Trigger Menu inside: token-input.spec.ts holds the
// person's path, including how a Model-controlled Token Input keeps its menu
// closed.
test("the agent drives a Token Input with a Trigger Menu inside, and typing goes on after a refusal", async ({ page }) => {
  const field = page.getByRole("textbox", { name: "Model value", exact: true })
  const model = page.getByTestId("model")

  await page.goto("/token-input.html")
  await expect(field).toBeAttached()

  await act(page, { ref: "Model value", action: "setValue", args: [["hello"]] })
  await expect(model).toContainText("\"hello\"")
  await expect(field).toHaveText("hello")
  await act(page, {
    ref: "Model value",
    action: "setValue",
    args: [["hello!"]]
  })
  await expect(field).toHaveText("hello")
  await expect(model).not.toContainText("!")

  await field.click()
  await field.press("ControlOrMeta+End")
  await page.keyboard.type(" there")
  await expect(model).toContainText("hello there")
  await expect(field).toHaveText("hello there")

  // The uncontrolled one next to it still opens its menu.
  await page.getByRole("textbox", { name: "Own value", exact: true }).click()
  await page.keyboard.type("@k")
  await expect(page.locator("#uncontrolled ui-trigger-menu-content"))
    .toHaveAttribute("data-open")
})
