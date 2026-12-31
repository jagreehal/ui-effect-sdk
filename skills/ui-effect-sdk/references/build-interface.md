# Build an interface from the bindings

## 1. Find the entries

`node_modules/ui-effect-sdk/docs/components/README.md` lists all 57 entries.
To pick one for a job (a Switch to turn a setting on or off, a Select for one
of several options in a popup), use the table in ui-sdk's
`node_modules/@ui-sdk/core/skills/ui-sdk/references/build-interface.md`.

Then read the entry's page, `docs/components/<entry>.md`. It lists:

- **Bindings**: one per element, like `Select`, `SelectTrigger`, `SelectItem`.
- **Keys the Model controls**, each with its combinator, and whether it takes a
  Schema.
- **Composition**: the tree the parts go in, like
  `ui-select > ui-select-trigger > button`.
- **Styling hooks**: the `data-*` attributes each part sets.

For keyboard, focus and agent behaviour, read the same entry's page in ui-sdk:
`node_modules/@ui-sdk/web/docs/components/<entry>.md`.

## 2. Write the component

The Model holds every value the interface controls. Each binding is a function
of `h`; pipe a combinator onto it for each controlled key, then add its parts
with `.children`. This component has two rules in `update`, and shows both in
a status line:

```ts Notifications.ts
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Switch, SwitchThumb } from "ui-effect-sdk/switch"

export const Message = UiSchema.TaggedEnum({
  ToggledEmail: { on: Schema.Boolean },
  ToggledMentions: { on: Schema.Boolean, source: Schema.String }
})

export const Notifications = Html.component({
  name: "Notifications",
  model: Schema.Struct({
    email: Schema.Boolean,
    mentions: Schema.Boolean,
    status: Schema.String
  }),
  message: Message
}).make({
  init: () => ({
    email: true,
    mentions: true,
    status: "Mentions need email on."
  }),
  update: {
    // Email off turns mentions off with it.
    ToggledEmail: ($, { on }) =>
      $.evolve({
        email: on,
        mentions: (mentions) => on && mentions,
        status: on ? "Email on." : "Email off, so mentions are off too."
      }),
    // Refused while email is off.
    ToggledMentions: ($, { on, source }) =>
      $.model.email
        ? $.evolve({
          mentions: on,
          status: on ? "Mentions on." : "Mentions off."
        })
        : $.evolve({ status: `Refused ${source}: mentions need email on.` })
  },
  view: (h, model) =>
    h.div.children(
      Switch(h)
        .attr("aria-label", "Email")
        .pipe(Switch.checked(model.email, (on) => Message.ToggledEmail({ on })))
        .children(SwitchThumb(h)),
      Switch(h)
        .attr("aria-label", "Mentions")
        .pipe(
          Switch.checked(
            model.mentions,
            (on, { source }) => Message.ToggledMentions({ on, source })
          )
        )
        .children(SwitchThumb(h)),
      h.output.attr("data-testid", "status").children(model.status)
    )
})
```

- `$.evolve` takes each field's new value, or a function of its current value,
  like `mentions` above.
- `$.model` returned unchanged refuses a change. The element keeps showing the
  Model's value, so the switch doesn't move.
- The handler's second argument is `{ reason, source }`. `source` is
  `"mouse"`, `"keyboard"`, `"agent"` and so on.
- Return `undefined` from a handler to send no message at all.
- `h.output` is a live region, so screen readers announce the status too.

### Name every state

Before you write `update`, look for states the Model only implies. This one
allows a payment that is paid and still in review:

```ts payment-before.ts
import { Schema } from "effect"

export const PaymentModel = Schema.Struct({
  amount: Schema.String,
  reviewing: Schema.Boolean,
  paid: Schema.Boolean
})
```

One `status` field makes that impossible:

```ts payment-after.ts
import { Schema } from "effect"

export const PaymentModel = Schema.Struct({
  amount: Schema.String,
  status: Schema.Literals(["editing", "reviewing", "paid"])
})
```

If a state has its own data, like a paid payment's receipt number, make
`status` a `Schema.TaggedUnion` and put the data in that case.

Then go through every message for each status, and accept, refuse or change
it. That finds what the types can't: here, that the amount could still change
once paid. An agent can send a request your view never offers, so refuse it in
`update`, and disable the control too so people see why:

```ts payment-update.ts
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Input } from "ui-effect-sdk/input"
import { PaymentModel } from "./payment-after.ts"

const Message = UiSchema.TaggedEnum({
  ChangedAmount: { amount: Schema.String },
  Paid: {}
})

export const Payment = Html.component({
  name: "Payment",
  model: PaymentModel,
  message: Message
}).make({
  init: () => ({ amount: "10", status: "editing" as const }),
  update: {
    ChangedAmount: ($, { amount }) =>
      $.model.status === "paid" ? $.model : $.evolve({ amount }),
    Paid: ($) =>
      Number($.model.amount) > 0 ? $.evolve({ status: "paid" }) : $.model
  },
  view: (h, model) =>
    h.div(
      Input.text(h, {
        input: h.input.attr("aria-label", "Amount").attr("inputmode", "decimal")
          .prop("disabled", model.status === "paid"),
        value: model.amount,
        onChange: (amount) => Message.ChangedAmount({ amount })
      }),
      h.button.attr("type", "button")
        .disabled(model.status === "paid")
        .on("click", Message.Paid())
        .children("Pay")
    )
})
```

The amount is the text as typed. Turn it into a number on each key and `10.05`
can't be typed, because `10.0` becomes `10`. Parse it when it's paid.

Check the rules that are left with `Story.explore`: [testing.md](testing.md).

## 3. Bind each kind of key

| Key                                                                           | How                                                                                                                                                                                  |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Typed (`checked`, `open`, `pressed`, `page`, ...)                             | `Switch.checked(model.x, (x) => Message.Changed({ x }))`                                                                                                                             |
| Untyped (Select, Combobox, Calendar, Date Picker, Listbox, Token Input value) | `Select.value(Role, model.role, (role) => Message.ChoseRole({ role }))`, where `Role` is a Schema such as `Schema.Literals([...])`                                                   |
| Typed, but wider than you need                                                | `Slider.value.as(Schema.Finite, model.amount, (amount) => Message.SetAmount({ amount }))`                                                                                            |
| Text in `Input`, `PasswordInput`, `Textarea`                                  | `Input.text(h, { input: h.input.attr("aria-label", "Reference"), value: model.reference, onChange })`                                                                                |
| Text in an Autocomplete                                                       | `Autocomplete.text(h, { input: h.input, value: model.city, onChange, children: (input) => [AutocompleteInput(h)(input), ...] })`; `Autocomplete.value` only if `update` refuses text |
| Several keys on one element                                                   | `Tree(h).pipe(Tree.value(...), Tree.expanded(...), Tree.checked(...))`                                                                                                               |

A value the Schema rejects sends no message and logs a console error, so the
element keeps the Model's value. A Combobox's search text (`query`) and a
Command's highlighted `value` stay with ui-sdk: they're mid-interaction state.

## 4. Mount it

Register each entry once, before mounting:

```ts main.ts
import "@ui-sdk/web/switch"
import { createAgent } from "@ui-sdk/web/agent"
import { Effect, Layer } from "effect"
import { BrowserHost } from "effect/ui/html"
import { Notifications } from "./Notifications.ts"

// Lets an agent, and the Playwright tests, act on the page.
Object.assign(globalThis, { agent: createAgent() })

const root = document.querySelector("#root")

if (root === null) {
  throw new Error("index.html has no #root")
}

Layer.launch(BrowserHost.mount(Notifications, {}, root)).pipe(Effect.runFork)
```

With server rendering, the order changes: see
[server-rendering.md](server-rendering.md).

## 5. Make a styled component

A styled component is a function that takes `h` and returns the bound element
with its classes, so callers keep chaining `.pipe` and `.children`. Keep the
combinator at the call site, where the Model is.
[compose-component.md](compose-component.md) writes one.

## 6. Load data and send requests

Effect UI's queries load data and its Commands send requests. Your Model keeps
the interface state, like a Drawer's `open`.

Give each query a `staleTime` and its typed error. A Command that changes the
data invalidates the query's tag, and Effect UI refetches it:

```ts cart.ts
import { Effect, Schema } from "effect"
import { HttpClient, HttpClientResponse } from "effect/http"
import { Query } from "effect/ui"

export class CartUnavailable
  extends Schema.TaggedError<CartUnavailable>()("CartUnavailable", {})
{}

export const CartTag = Query.Tag("cart")

export class GetCart extends Query.Service<GetCart>()("shop/GetCart", {
  success: Schema.Array(Schema.String),
  error: CartUnavailable,
  staleTime: "30 seconds",
  tags: [CartTag]
}) {
  static readonly layer = this.toLayer(Effect.gen(function*() {
    const client = HttpClient.filterStatusOk(yield* HttpClient.HttpClient)

    return () =>
      client.get("/api/cart").pipe(
        Effect.flatMap(
          HttpClientResponse.schemaBodyJson(Schema.Array(Schema.String))
        ),
        Effect.mapError(() => new CartUnavailable())
      )
  }))
}
```

- Declare it on the component, `queries: { cart: { query: GetCart, args: () => ({}) } }`,
  and draw loading, failure and success with
  `AsyncResult.match(h.queries.cart, ...)`.
- Return a Command from `update` with `$.run(AddToCart.make({ id }))`. Map its
  success and its errors to messages.
- Disable the button with `.disabled(h.isRunning(AddToCart))`.
- Provide each component's layers with `Component.provide`, and
  `FetchHttpClient.layer` where you mount.

In the ui-effect-sdk repository, `example/src/Shop.ts` and
`example/src/ProductCard.ts` put these together with a Drawer. Effect UI's data
guide is `node_modules/effect/ai-docs/src/90_ui/04_data/LLMS.md`.
