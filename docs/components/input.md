---
title: Input
description: "Enter text, add a clear button, and connect the value to your form or state."
---

# Input

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/input" // registers the elements
import { Input, InputClear, InputGroup } from "ui-effect-sdk/input"
```

Enter text, add a clear button, and connect the value to your form or state.

Use the following composition to build a `ui-input` or a `ui-input-group`:

```text
ui-input
└── input

ui-input-group
├── ui-input
│   └── input
└── ui-input-clear
    └── button
```

`<ui-input>` wraps your own `<input>`, so put its type, placeholder, autocomplete and other native attributes on the input. `<ui-input-group>` holds text or buttons around it, and `<ui-input-clear>` wraps a button that empties it.

&lt;ui-input-group&gt; holds a field with icons, text and buttons around it. Presses on its text and icons focus the field. &lt;ui-input-clear&gt; wraps a button that empties the field, shown while there's text to clear.

## Bindings

| Binding      | Element            | Controlled by the Model               |
| ------------ | ------------------ | ------------------------------------- |
| `Input`      | `<ui-input>`       | `Input.text`, with a native `<input>` |
| `InputGroup` | `<ui-input-group>` | –                                     |
| `InputClear` | `<ui-input-clear>` | –                                     |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-input-group` (`[data-slot="input-group"]`): `data-filled` (Present while the field in the group holds any text), `data-disabled` (Present while the field in the group is disabled, by itself or a `<fieldset>`), `data-readonly` (Present while the field in the group is read-only).
- `ui-input-clear > button` (`[data-slot="input-clear"]`): `data-filled` (Present while the field in the group holds any text), `data-disabled` (Present while the field in the group is disabled, by itself or a `<fieldset>`), `data-readonly` (Present while the field in the group is read-only).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element            | Attribute       | Type      | Default | What it does                                                          |
| ------------------ | --------------- | --------- | ------- | --------------------------------------------------------------------- |
| `<ui-input>`       | `default-value` | `string`  |         | The value it starts with.                                             |
|                    | `debug`         | `boolean` |         | Logs every change to the console, with its reason and what caused it. |
| `<ui-input-group>` | `debug`         | `boolean` |         | Logs every change to the console, with its reason and what caused it. |

## Example

In the ui-effect-sdk repository: `example/src/Payment.ts`.
