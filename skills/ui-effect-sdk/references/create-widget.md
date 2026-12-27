# Build a widget ui-sdk doesn't ship

A widget ui-sdk doesn't have, like a transfer list, takes three
files: a primitive made with `@ui-sdk/core`, the custom elements made from it,
and the binding to Effect UI, like ui-effect-sdk's own.

Check first that no entry covers it: `docs/components/README.md` lists all 57.
If one covers part of it, compose that entry rather than rewriting its
behaviour. A primitive that needs its own options, like two lists that share a
selection, writes `role: "option"` on its own slots instead.

## 1. The primitive

Follow ui-sdk's guide for this step:
`node_modules/@ui-sdk/core/skills/ui-sdk/references/create-component.md`. Write
the spec, then the primitive with `definePrimitive`, from ui-sdk's behaviours.

Each key the Model controls takes four things: an option, its name in
`controlled`, a `sync` that copies the option into state, and a
`createChange` call that asks for a new value. This is a whole stepper, kept small
to show the parts (for a real one, use `ui-effect-sdk/stepper`):

```ts stepper-primitive.ts
import { type ChangeDetails, createChange, definePrimitive } from "@ui-sdk/core"

interface StepperOptions {
  step?: number
  defaultStep?: number
  onStepChange?: (
    step: number,
    details: ChangeDetails<"step-press" | "imperative">
  ) => void
}

export const stepper = definePrimitive({
  name: "stepper",
  options: { step: "number", defaultStep: "number", onStepChange: "callback" },
  controlled: ["step"],
  state: (options: StepperOptions) => ({
    step: options.step ?? options.defaultStep ?? 1
  }),
  // The Model's answer arrives here, as a new `step`.
  sync: (options) => options.step === undefined ? {} : { step: options.step },
  api: (context) => {
    const change = createChange(context)

    return {
      setStep: (step: number) => {
        change("step", step, { reason: "imperative" })
      },
      press: (step: number, event?: Event) => {
        change("step", step, { reason: "step-press", event })
      }
    }
  },
  slots: (slot) => ({
    root: slot({ role: "group" }),
    step: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (state, { key }) => ({
        type: "button",
        "aria-current": Number(key) === state.step ? "step" : undefined,
        "data-complete": Number(key) < state.step ? "" : undefined
      }),
      press: ({ api, key }, event) => api.press(Number(key), event)
    })
  }),
  agent: { actions: ["setStep"] }
})
```

Put `role`, `focus`, `press` and `keys` on the slot, not in `attrs`. For a
list that moves focus with the arrow keys, use `createRovingFocus`. To move a
selection between lists, use `createSelection` with `bindDrag`, and cancel the document's `selectstart` and `dragstart` while it drags, or Safari selects the page's text;
`createTransfer` moves one item at a time.

## 2. The elements

`createParts` turns the primitive into custom elements. Use your own prefix,
since `ui-` is ui-sdk's. See
`node_modules/@ui-sdk/core/skills/ui-sdk/references/web-components.md`.

```ts stepper-elements.ts
import { createParts, wrappedButton } from "@ui-sdk/web"
import { stepper } from "./stepper-primitive.ts"

createParts(stepper, {
  root: { tag: "app-stepper", display: "block", api: ["setStep"] },
  step: { tag: "app-stepper-step", target: wrappedButton, display: "contents" }
})
```

In a package whose `package.json` says `"sideEffects": false`, list this file
there, like `"sideEffects": ["./src/stepper-elements.ts"]`. Otherwise a
production build drops it, and the elements work in dev but not in the build.

Import this file once, at the app's entry point, as you do
`@ui-sdk/web/<entry>`.

The element now has a `step` property and fires `stepchange`, with
`{ value, reason, source }` in `event.detail`. `preventDefault()` cancels the
change. The binding depends on that shape.

## 3. The binding

`Html.customElement` from `effect/ui/html` describes the element's properties
and events. `change` from `ui-effect-sdk` is the Schema of a change event's
detail, and `controlled` makes the combinator:

```ts stepper.ts
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { change, controlled } from "ui-effect-sdk"

const StepperElement = Html.customElement({
  tag: "app-stepper",
  properties: { step: Schema.Number },
  events: { stepchange: change(Schema.Number) }
})

export const Stepper = Object.assign(StepperElement, {
  step: controlled<"step", "stepchange", number>("step", "stepchange")
})

/** Holds a `<button>`. Its `value` is the step's number. */
export const StepperStep = Html.customElement({ tag: "app-stepper-step" })
```

For a key whose value isn't typed, use `decoded("value", "valuechange")` with
`Schema.Unknown`, as `node_modules/ui-effect-sdk/src/generated/select.ts`
does. Its combinator takes a Schema first.

Use it like any other binding:

```ts Checkout.ts
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Stepper, StepperStep } from "./stepper.ts"

const Message = UiSchema.TaggedEnum({
  MovedStep: { step: Schema.Number, source: Schema.String }
})

const steps = ["Cart", "Address", "Payment"]

export const Checkout = Html.component({
  name: "Checkout",
  model: Schema.Struct({ step: Schema.Number, status: Schema.String }),
  message: Message
}).make({
  init: () => ({ step: 1, status: "Step 1 of 3." }),
  update: {
    // Refused: steps can't be skipped.
    MovedStep: ($, { step, source }) =>
      step > $.model.step + 1
        ? $.evolve({
          status: `Refused ${source}: finish step ${$.model.step} first.`
        })
        : $.evolve({ step, status: `Step ${step} of 3.` })
  },
  view: (h, model) =>
    h.div.children(
      Stepper(h)
        .attr("aria-label", "Checkout steps")
        .pipe(
          Stepper.step(
            model.step,
            (step, { source }) => Message.MovedStep({ step, source })
          )
        )
        .children(
          ...steps.map((name, index) =>
            StepperStep(h).key(name).attr("value", String(index + 1)).children(
              h.button(name)
            )
          )
        ),
      h.output.attr("data-testid", "status").children(model.status)
    )
})
```

## What the Model changes inside a primitive

- **`change()` returns `false`, even when `update` accepts.** The binding
  cancels every change, then writes the Model's value back. Don't clear a
  selection or move focus on `true`. React to the new value or the new items,
  like `createRovingFocus`'s `onItemsChange` and `createFocusRecovery`.
- **Two presses can come before one render.** Each `change` starts from the
  state the last render wrote, so a widget that sends a whole new list loses the
  first press. Have each press report what was pressed, and let `update` apply
  it to the Model.
- **Writing the property fires no event**, so a render can't loop.
- **Pass `{ reason, event }` to `change`.** `source` comes from the event.
- **`closed: true` on `agent` guards `setValue` only.** An action of your own
  gets unknown items as the agent sent them, so check them yourself.
- **An agent reads only "didn't take" when `update` refuses.** To give it the
  reason, have the action return a promise that waits one
  `requestAnimationFrame`, then rejects with the text of your status part if the
  value didn't change. The bridge answers after two frames, so a timer can be
  late: use one only when `document.hidden`. Accepted steps then report
  `result: "pending"`.

## 4. Make it agent-ready and test it

The primitive's `agent: { actions: [...] }` says what an agent may call; see
ui-sdk's `agent-ready.md`. Then follow [agents.md](agents.md) and
[testing.md](testing.md). The Playwright test drives the real element, which
is the only place the binding, the element and the Model meet.

`checkServer` from `@ui-sdk/core/testing` checks the primitive's server HTML in
Vitest without a DOM. ui-sdk's `mount` and `checkPattern` need one, like jsdom,
so test keys and focus in Playwright instead. Run it in Firefox and WebKit too:
Safari doesn't focus a button on click.

To style it, follow [compose-component.md](compose-component.md).

A larger one, built by an agent from this recipe, is the transfer list in
[example/src/transfer-list](https://github.com/jagreehal/ui-effect-sdk/tree/main/example/src/transfer-list):
two lists with selection, drag, typeahead and an agent's refusals.
