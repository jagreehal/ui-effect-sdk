---
title: Registry
description: "Add ui-sdk components in shadcn/ui's look to an Effect UI app with the shadcn CLI, next to shadcn-effect's components."
---

# Registry

This site serves a [shadcn registry](https://ui.shadcn.com/docs/registry) of
styled ui-sdk components. The shadcn CLI copies each one into your project as a
TypeScript file you own: Tailwind classes in shadcn/ui's new-york look over
ui-effect-sdk's bindings. It's built to sit beside
[shadcn-effect](https://www.shadcn-effect.com), which ports shadcn/ui to Effect
UI's kit: the components share its theme, its `cn` helper and its icons.

| Item           | Example             |
| -------------- | ------------------- |
| `tree`         | `tree-demo`         |
| `token-input`  | `token-input-demo`  |
| `color-picker` | `color-picker-demo` |

Each component page shows its styled example under **Styled with shadcn/ui**.

## Set up the project

Start from shadcn-effect's [installation](https://www.shadcn-effect.com/docs/installation):
a Vite app with Tailwind CSS, then its init item, which writes
`components.json`, adds shadcn/ui's theme variables and installs `cn` and
the icons:

```sh
pnpm dlx shadcn@latest init https://www.shadcn-effect.com/r/init.json
```

## Add a component

Point the CLI at an item:

```sh
pnpm dlx shadcn@latest add https://jagreehal.github.io/ui-effect-sdk/r/tree.json
```

The CLI installs `ui-effect-sdk`, `@ui-sdk/web` and `@ui-sdk/core` at the
versions this site tests, then the shadcn-effect helpers the file imports, then
writes `components/ui/tree.ts`. An example installs its component with it:

```sh
pnpm dlx shadcn@latest add https://jagreehal.github.io/ui-effect-sdk/r/tree-demo.json
```

To add items by name, put the registry in `components.json`:

```json
{
  "registries": {
    "@shadcn-effect": "https://www.shadcn-effect.com/r/{name}.json",
    "@ui-effect-sdk": "https://jagreehal.github.io/ui-effect-sdk/r/{name}.json"
  }
}
```

```sh
pnpm dlx shadcn@latest add @ui-effect-sdk/tree @ui-effect-sdk/color-picker
```

## Register the elements and mount

Import each ui-sdk entry once at your entry point, as [Getting
started](getting-started.md) shows, then mount the example:

```ts
import "./style.css"
import "@ui-sdk/web/tree" // registers the elements
import { TreeDemo } from "@/components/examples/tree-demo"
import { Effect, Layer } from "effect"
import { BrowserHost } from "effect/ui/html"

const Main = BrowserHost.mount(TreeDemo, {}, document.getElementById("app")!)

Layer.launch(Main).pipe(Effect.runFork)
```

## How a component looks

Each file re-exports the binding that holds the Model's keys, like `Tree`,
and exports styled parts that take `h` and an optional `class`, as
shadcn-effect's do. They return the element, so you keep chaining `.attr`,
`.pipe` and `.children`:

```ts
TreeRoot(h)
  .attr("aria-label", "Files")
  .pipe(
    Tree.value(model.selected, (selected) => Msg.SelectedFile({ selected }))
  )
  .children(...items)
```

The classes read shadcn/ui's theme variables (`--card`, `--accent`,
`--ring`, ...), so the components follow your theme and dark mode.

## Compose your own with your agent

The registry holds three components; ui-effect-sdk binds 56 entries. For the
rest, ask your coding agent. The skill the package ships has a recipe,
`skills/ui-effect-sdk/references/compose-component.md`, that writes any entry
as a styled file in this shape: it reads the entry's parts and styling hooks,
takes shadcn/ui's classes, re-exports the binding and checks the result in a
browser. Ask:

> Compose a styled Rating with the ui-effect-sdk skill.

The agent writes `components/ui/rating.ts` next to the ones from the registry,
and it's yours to change like them.
