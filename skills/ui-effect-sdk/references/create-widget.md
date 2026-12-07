# Build a widget ui-sdk doesn't ship

A widget ui-sdk doesn't have, like a stepper or a transfer list, takes two
steps: build it as a custom element with `@ui-sdk/core`, then bind it to
Effect UI the way ui-effect-sdk binds ui-sdk's own elements.

Check first that no entry covers it: `docs/components/README.md` lists all 56.
If one covers part of it, compose that entry rather than rewriting its
behaviour.

## 1. Build the element with @ui-sdk/core

Follow ui-sdk's guide for this step, not this one:

- `node_modules/@ui-sdk/core/skills/ui-sdk/references/create-component.md`:
  write the spec, then the primitive with `definePrimitive`, from ui-sdk's
  behaviours.
- `node_modules/@ui-sdk/core/skills/ui-sdk/references/web-components.md`:
  `createParts` from `@ui-sdk/web` turns the primitive into custom elements,
  like `<ui-stepper>`.

Give each key the app controls a property and a change event, as ui-sdk's own
elements do: `step` and `stepchange`, with `{ value, reason, source }` in
`event.detail` and `preventDefault()` cancelling the change. The binding
depends on that shape.

## 2. Bind it

`Html.customElement` from `effect/ui/html` describes the element's properties
and events. `change` from `ui-effect-sdk` is the Schema of a change event's
detail, and `controlled` makes the combinator:

```ts stepper.ts
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { change, controlled, decoded } from "ui-effect-sdk"

const StepperElement = Html.customElement({
  tag: "ui-stepper",
  properties: {
    step: Schema.Number,
    value: Schema.Unknown
  },
  events: {
    stepchange: change(Schema.Number),
    valuechange: change(Schema.Unknown)
  }
})

export const Stepper = Object.assign(StepperElement, {
  // A typed key: the combinator takes the value and a handler.
  step: controlled<"step", "stepchange", number>("step", "stepchange"),
  // An untyped key: the combinator takes a Schema first.
  value: decoded("value", "valuechange")
})
```

The generated files in `node_modules/ui-effect-sdk/src/generated/` follow the
same shape: `switch.ts` for a typed key, `select.ts` for an untyped one. Copy
the one closest to your widget.

Use it like any other binding:
`Stepper(h).attr("aria-label", "Checkout steps").pipe(Stepper.step(model.step, (step) => Message.MovedStep({ step })))`.

## 3. Make it agent-ready and test it

The primitive's `agent: { actions: [...] }` says what an agent may call; see
ui-sdk's `agent-ready.md`. Then follow [agents.md](agents.md) and
[testing.md](testing.md). The Playwright test drives the real element, which
is the only place the binding, the element and the Model meet.

To style it, follow [compose-component.md](compose-component.md).
