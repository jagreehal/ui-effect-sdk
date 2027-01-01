# Test it

Two layers, and every interface gets both:

- **Story and Scene tests** (Vitest, no browser) for `update`: what each
  request does to the Model, from a person and from the agent.
- **Playwright tests** for the real elements: ui-sdk's keyboard, focus and
  agent bridge, and the binding between them and the Model.

## Story and Scene tests

Effect UI's testing guide is
`node_modules/effect/ai-docs/src/90_ui/10_testing/LLMS.md`: a `Story` drives
`update` with messages, a `Scene` drives the rendered view.

A Story sends messages straight to `update`, with no view, and reads the
Model after each:

```ts Notifications.story.test.ts
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { Story } from "effect/ui/testing"
import { Message, Notifications } from "./Notifications.ts"

describe("Notifications update", () => {
  it.effect("turns mentions off with email, then refuses them", () =>
    Effect.gen(function*() {
      const story = yield* Story.make(Notifications, {})

      story.send(Message.ToggledEmail({ on: false }))
      assert.strictEqual(story.model.mentions, false)

      story.send(Message.ToggledMentions({ on: true, source: "agent" }))
      assert.strictEqual(story.model.mentions, false)
      assert.strictEqual(
        story.model.status,
        "Refused agent: mentions need email on."
      )
    }))
})
```

A written Story checks the orders you thought of. `Story.explore` tries every
order of the messages you list, up to `depth`, and throws the shortest path
that breaks a rule, written as Story steps. Use it when `update` couples
controls. List requests it should refuse too:

```ts Notifications.explore.test.ts
import { assert, describe, it } from "@effect/vitest"
import { Story } from "effect/ui/testing"
import { Message, Notifications } from "./Notifications.ts"

describe("Notifications rules", () => {
  it("never has mentions on while email is off", () => {
    const { closed } = Story.explore(
      Notifications,
      {},
      {
        messages: [
          Message.ToggledEmail({ on: true }),
          Message.ToggledEmail({ on: false }),
          ...["mouse", "agent"].flatMap((source) => [
            Message.ToggledMentions({ on: true, source }),
            Message.ToggledMentions({ on: false, source })
          ])
        ],
        // What must never happen.
        invariant: ({ model }) => model.email || !model.mentions,
        // What each request does.
        transition: ({ after, before, message }) =>
          message._tag === "ToggledEmail"
            ? after.email === message.on &&
              after.mentions === (message.on && before.mentions)
            : after.mentions === (before.email && message.on),
        depth: 10
      }
    )

    // No order of these messages, however long, reaches a new state.
    assert.isTrue(closed)
  })
})
```

An invariant says what must never happen, so an `update` that ignores every
message passes it. Always give `transition` too, and check what each request
should do, refused ones included.

`closed` is `false` when the search stops at `depth` with states left to try.
A Model that counts or logs never closes, so leave that assertion out there,
and lower `depth` if it throws for running out of `states`.
If `update` runs a Command, list its results under `commands`.

A Scene checks the bindings: that each element's change event reaches
`update` and the element shows the Model.
`HtmlScene.make` renders the component without a browser, and `fireElement`
sends a binding's change event as ui-sdk would, with `detail.source` set to
whoever you're testing:

```ts Notifications.scene.test.ts
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import { Switch } from "ui-effect-sdk/switch"
import { Notifications } from "./Notifications.ts"

const email = Locator.attr("aria-label", "Email")
const mentions = Locator.attr("aria-label", "Mentions")

describe("Notifications", () => {
  it.effect("refuses mentions while email is off, and says why", () =>
    Effect.gen(function*() {
      const scene = yield* HtmlScene.make(Notifications, {})

      scene.fireElement(Switch, email, "checkedchange", {
        value: false,
        reason: "press",
        source: "mouse"
      })
      assert.strictEqual(scene.get(mentions).props?.checked, false)

      scene.fireElement(Switch, mentions, "checkedchange", {
        value: true,
        reason: "imperative",
        source: "agent"
      })
      assert.strictEqual(scene.get(mentions).props?.checked, false)
      scene.expect(Locator.testId("status")).toHaveText(
        "Refused agent: mentions need email on."
      )
    }))
})
```

An element without an `aria-label` or test id, like a Select named by its
label part, is found by its tag: `Locator.tag("ui-select")`.

A Scene doesn't run ui-sdk: it can't show focus, keyboard handling, ARIA or
the agent bridge. Those need Playwright.

## Playwright tests

What each test must do:

- **Fail on any console or page error.** Use the fixture below in every spec.
- **Check after every change that the element, the Model and the agent agree**:
  the element's own property (`checked`, `value`, `open`), its ARIA, what the
  view shows from the Model, and `agent.snapshot()`. Check after accepted
  changes and after refused, clamped and rewritten ones, from a person and
  from the agent.
- **Click every control, and after each click assert the state of every
  control** and the status text, not only the one you clicked. A coupled
  change that `update` makes to another control is where drift hides.
- **Retry, don't sleep.** `inSync` retries the assertions until they hold.
- **Assert known upstream bugs exactly**, never with `test.fail`: `test.fail`
  passes on any failure, so it hides a new one. Assert the wrong behaviour as
  it is today, and allow a known console error with `errorCollector.expect`,
  which also fails once the error stops happening. Either way the test flips
  when upstream fixes it.

The fixture, from `example/e2e/fixtures.ts` in the ui-effect-sdk repository:

```ts fixtures.ts
import { expect, test as base } from "@playwright/test"

export { expect }

/** A known upstream error: allowed, and required to happen. */
export interface KnownError {
  readonly pattern: RegExp
  readonly reason: string
}

interface ErrorCollector {
  readonly errors: ReadonlyArray<string>
  readonly expect: (known: KnownError) => void
}

export const test = base.extend<{ errorCollector: ErrorCollector }>({
  errorCollector: [
    async ({ page }, use) => {
      const errors: Array<string> = []
      const known: Array<KnownError> = []

      page.on(
        "pageerror",
        (error) => errors.push(`pageerror: ${error.message}`)
      )
      page.on("console", (message) => {
        if (message.type() === "error") {
          errors.push(`console.error: ${message.text()}`)
        }
      })

      await use({ errors, expect: (k) => known.push(k) })

      const unexpected = errors.filter((error) =>
        !known.some((k) => k.pattern.test(error))
      )

      expect(unexpected, `Unexpected browser errors:\n${unexpected.join("\n")}`)
        .toEqual([])

      for (const k of known) {
        expect(
          errors.some((error) => k.pattern.test(error)),
          `Known error no longer happens, remove it: ${k.reason}`
        ).toBe(true)
      }
    },
    { auto: true }
  ]
})

/** Runs `assertions` as one named step, retrying until they hold. */
export const inSync = (
  step: string,
  assertions: () => Promise<void>
): Promise<void> =>
  test.step(step, () => expect(assertions).toPass({ timeout: 5000 }))
```

The test for the component in [build-interface.md](build-interface.md), whose
`main.ts` puts the bridge on `globalThis.agent`:

```ts notifications.spec.ts
import type { Page } from "@playwright/test"
import type { createAgent } from "@ui-sdk/web/agent"
import { expect, inSync, test } from "./fixtures.ts"

declare global {
  var agent: ReturnType<typeof createAgent>
}

interface State {
  readonly email: boolean
  readonly mentions: boolean
  readonly status: string
}

const agrees = (page: Page, step: string, state: State) =>
  inSync(step, async () => {
    const snapshot = await page.evaluate(() => globalThis.agent.snapshot())

    for (
      const [name, on] of [
        ["Email", state.email],
        ["Mentions", state.mentions]
      ] as const
    ) {
      const control = page.getByRole("switch", { name })

      await expect(control).toHaveJSProperty("checked", on)
      await expect(control).toHaveAttribute("aria-checked", String(on))
      expect(snapshot.find((c) => c.label === name)?.["checked"]).toBe(on)
    }

    await expect(page.getByTestId("status")).toHaveText(state.status)
  })

const act = (page: Page, ref: string, on: boolean) =>
  page.evaluate(
    ([ref, on]) =>
      globalThis.agent.act({
        steps: [{ ref, action: "setChecked", args: [on] }]
      }),
    [ref, on] as const
  )

test("every change goes through update, from a person or the agent", async ({ page }) => {
  await page.goto("/")
  await page.waitForFunction(() => "agent" in globalThis)
  await agrees(page, "initial", {
    email: true,
    mentions: true,
    status: "Mentions need email on."
  })

  await page.getByRole("switch", { name: "Mentions" }).click()
  await agrees(page, "person turns mentions off", {
    email: true,
    mentions: false,
    status: "Mentions off."
  })

  await act(page, "Mentions", true)
  await agrees(page, "agent turns mentions on", {
    email: true,
    mentions: true,
    status: "Mentions on."
  })

  await page.getByRole("switch", { name: "Email" }).click()
  await agrees(page, "person turns email off: mentions go off too", {
    email: false,
    mentions: false,
    status: "Email off, so mentions are off too."
  })

  await page.getByRole("switch", { name: "Mentions" }).click()
  await agrees(page, "person turns mentions on: refused", {
    email: false,
    mentions: false,
    status: "Refused mouse: mentions need email on."
  })

  // A step update refuses fails the act call.
  expect((await act(page, "Mentions", true)).ok).toBe(false)
  await agrees(page, "agent turns mentions on: refused", {
    email: false,
    mentions: false,
    status: "Refused agent: mentions need email on."
  })
})
```

Playwright clicks only what it can see, and an unstyled `ui-switch` with no
text has no size: style the elements first ([styling.md](styling.md)).

Add keyboard steps for anything a person does with keys (Space on a switch,
arrows in a list, Escape in a popup), and the same checks after each. With
server rendering, run the test on the server-rendered page too.

In the ui-effect-sdk repository, `example/e2e/payment.spec.ts` does this for a
Select, Switch, Slider, Input and Dialog, and `site/e2e/home.spec.ts` for each
card on the docs site's home page.

## Run them

`pnpm exec vitest run` for the Story and Scene tests, and
`pnpm exec playwright test` for the browser tests (or your package manager's
exec). Run Playwright in Firefox and WebKit as well as Chromium:
focus, typing and the caret differ between them.
