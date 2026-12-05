---
title: Getting started
description: "Install the packages, register the elements, bind your first component and mount it."
---

# Getting started

## Install

ui-effect-sdk isn't on npm yet. Install it from a checkout of this repository
next to your app (change `../ui-effect-sdk` to its path), with its peer
dependencies:

```sh
pnpm add effect@^4.2.0 @ui-sdk/web@0.1.0-beta.24 @ui-sdk/core@0.1.0-beta.24 ui-effect-sdk@file:../ui-effect-sdk
```

Its exports point at the TypeScript source, so use a bundler that compiles
TypeScript, like Vite.

`@ui-sdk/web` pins an exact beta. Use the version in this repo's
`package.json`: the bindings are generated from that version's manifest.
`@ui-sdk/core` goes with it at the same version: `@ui-sdk/web` depends on
it, but pnpm doesn't link a dependency's dependencies into your
`node_modules`, and ui-sdk's agent skill
(`node_modules/@ui-sdk/core/skills/ui-sdk/`) ships in it.

## Register the elements

Each ui-sdk entry defines its custom elements when you import it. Import the
ones you use once, at your app's entry point:

```ts
import "@ui-sdk/web/switch"
```

Server-rendered apps import them after hydration starts; see
[Server rendering](server-rendering.md).

## Bind a component

Each `ui-effect-sdk/<entry>` module exports one binding per element. A key the
app controls, like a Switch's `checked`, has a combinator that reads the Model
and maps a requested change to a message:

```ts
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Switch, SwitchThumb } from "ui-effect-sdk/switch"

const Msg = UiSchema.TaggedEnum({ Toggled: { on: Schema.Boolean } })

export const Settings = Html.component({
  name: "Settings",
  model: Schema.Struct({ notify: Schema.Boolean }),
  message: Msg
}).make({
  init: () => ({ notify: false }),
  update: { Toggled: ($, { on }) => $.evolve({ notify: on }) },
  view: (h, model) =>
    Switch(h)
      .attr("aria-label", "Notifications")
      .pipe(Switch.checked(model.notify, (on) => Msg.Toggled({ on })))
      .children(SwitchThumb(h))
})
```

`$.evolve` takes the new value of each field it changes, or a function of the
field's current value: `$.evolve({ count: (n) => n + 1 })`.

The switch shows `model.notify`, whatever a click asked for. If `update`
ignores `Toggled`, the switch stays where it was.

## Mount it

```ts
import { Effect, Layer } from "effect"
import { BrowserHost } from "effect/ui/html"

const root = document.querySelector("#root")
if (root === null) throw new Error("no #root")

Layer.launch(BrowserHost.mount(Settings, {}, root)).pipe(Effect.runFork)
```

## Next

- [Controlling state](controlling-state.md) for Selects, Sliders, text fields
  and several keys on one element.
- [Components](components/README.md) for what each entry exports.
- The [examples](README.md#see-it-running), running with `pnpm dev`.
