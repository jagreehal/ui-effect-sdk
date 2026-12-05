---
title: Switch
description: "Turn a setting on or off."
---

# Switch

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/switch" // registers the elements
import { Switch, SwitchThumb } from "ui-effect-sdk/switch"
```

Turn a setting on or off.

Use the following composition to build a `ui-switch`:

```text
ui-switch
└── ui-switch-thumb
```

Wrap the switch and its text in a label. The thumb stays mounted and gets the switch's state, so CSS can slide it from one end to the other.

## Bindings

| Binding       | Element             | Controlled by the Model            |
| ------------- | ------------------- | ---------------------------------- |
| `Switch`      | `<ui-switch>`       | `Switch.checked`: `Schema.Boolean` |
| `SwitchThumb` | `<ui-switch-thumb>` | –                                  |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-switch` (`[data-slot="switch"]`): `data-checked` (Present while on), `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when read-only), `data-required` (Present when required), `data-unchecked` (Present while off), `data-invalid` (Present while a `Field` around it shows as invalid. The thumb doesn't get it).
- `ui-switch-thumb` (`[data-slot="switch-thumb"]`): `data-checked` (Present while on), `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when read-only), `data-required` (Present when required), `data-unchecked` (Present while off).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element       | Attribute   | Type      | Default | What it does                                                                            |
| ------------- | ----------- | --------- | ------- | --------------------------------------------------------------------------------------- |
| `<ui-switch>` | `disabled`  | `boolean` |         | Disables it like a native control: it can't be focused or changed, and isn't submitted. |
|               | `read-only` | `boolean` |         | Keeps it focusable and submitted, but stops changes.                                    |
|               | `required`  | `boolean` |         | Blocks form submission until it's checked, with the browser's own message.              |
|               | `name`      | `string`  |         | The name it submits under.                                                              |
|               | `value`     | `string`  | `"on"`  | What it submits while checked.                                                          |
|               | `form`      | `string`  |         | The id of a form to belong to, when it isn't inside that form.                          |
|               | `debug`     | `boolean` |         | Logs every change to the console, with its reason and what caused it.                   |

## Example

In the ui-effect-sdk repository: `example/src/Combos.ts`, `example/src/Payment.ts`.
