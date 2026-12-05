---
title: Collapsible
description: "Show and hide a panel, preserve its contents, and animate its height."
---

# Collapsible

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/collapsible" // registers the elements
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger
} from "ui-effect-sdk/collapsible"
```

Show and hide a panel, preserve its contents, and animate its height.

Use the following composition to build a `ui-collapsible`:

```text
ui-collapsible
├── ui-collapsible-trigger
│   └── button
└── ui-collapsible-panel
```

The trigger wraps your own native button, and the root and panel are block elements. Put other content around them, like a heading or a summary that always shows.

## Bindings

| Binding              | Element                    | Controlled by the Model              |
| -------------------- | -------------------------- | ------------------------------------ |
| `Collapsible`        | `<ui-collapsible>`         | `Collapsible.open`: `Schema.Boolean` |
| `CollapsibleTrigger` | `<ui-collapsible-trigger>` | –                                    |
| `CollapsiblePanel`   | `<ui-collapsible-panel>`   | –                                    |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-collapsible` (`[data-slot="collapsible"]`): `data-open` (Present while the panel is open), `data-closed` (Present while the panel is closed, including while it animates out), `data-disabled` (Present when the collapsible can't open or close).
- `ui-collapsible-trigger > button` (`[data-slot="collapsible-trigger"]`): `data-open` (Present while the panel is open), `data-closed` (Present while the panel is closed, including while it animates out), `data-disabled` (Present when the collapsible can't open or close).
- `ui-collapsible-panel` (`[data-slot="collapsible-panel"]`): `data-open` (Present while the panel is open), `data-closed` (Present while the panel is closed, including while it animates out), `data-disabled` (Present when the collapsible can't open or close), `data-starting-style` (Present for the panel's first frame. Style the state you animate from), `data-ending-style` (Present while the panel animates closed. Style the state you animate to).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                  | Attribute            | Type      | Default | What it does                                                                                                                |
| ------------------------ | -------------------- | --------- | ------- | --------------------------------------------------------------------------------------------------------------------------- |
| `<ui-collapsible>`       | `disabled`           | `boolean` | `false` | Stops the trigger from opening or closing the panel.                                                                        |
|                          | `debug`              | `boolean` |         | Logs every change to the console, with its reason and what caused it.                                                       |
| `<ui-collapsible-panel>` | `keep-mounted`       | `boolean` | `false` | Whether the panel stays in the page, hidden, while closed.                                                                  |
|                          | `hidden-until-found` | `boolean` | `false` | Keeps the closed panel in the page as `hidden="until-found"`, so the browser's find in page can match its text and open it. |
