---
title: Number Input
description: "Enter numbers, step through values, and format them for a locale."
---

# Number Input

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/number-input" // registers the elements
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor
} from "ui-effect-sdk/number-input"
```

Enter numbers, step through values, and format them for a locale.

Use the following composition to build a `ui-number-input`:

```text
ui-number-input
├── ui-number-input-scrub-area
│   └── ui-number-input-scrub-area-cursor
└── ui-number-input-group
    ├── ui-number-input-decrement
    │   └── button
    ├── ui-number-input-control
    │   └── input
    └── ui-number-input-increment
        └── button
```

`ui-number-input` holds the numeric value. `ui-number-input-group` wraps the text input and the optional step buttons. `ui-number-input-control` wraps your own `<input>`, and `ui-number-input-decrement` and `ui-number-input-increment` wrap your own `<button>`s, which change the value and repeat while held. Put input styles and accessible names on those native elements. `ui-number-input-scrub-area` is optional and changes the value as you drag it.

Typing updates the value when the text is valid and within bounds. Enter or blur commits it: the text is parsed, clamped, snapped to the step, and formatted. An empty input has the value `null`.

## Bindings

| Binding                      | Element                               | Controlled by the Model                             |
| ---------------------------- | ------------------------------------- | --------------------------------------------------- |
| `NumberInput`                | `<ui-number-input>`                   | `NumberInput.value`: `Schema.NullOr(Schema.Finite)` |
| `NumberInputGroup`           | `<ui-number-input-group>`             | –                                                   |
| `NumberInputControl`         | `<ui-number-input-control>`           | –                                                   |
| `NumberInputIncrement`       | `<ui-number-input-increment>`         | –                                                   |
| `NumberInputDecrement`       | `<ui-number-input-decrement>`         | –                                                   |
| `NumberInputScrubArea`       | `<ui-number-input-scrub-area>`        | –                                                   |
| `NumberInputScrubAreaCursor` | `<ui-number-input-scrub-area-cursor>` | –                                                   |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-number-input` (`[data-slot="number-input"]`): `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when read-only), `data-required` (Present when required), `data-scrubbing` (Present while a drag on the scrub area changes the value).
- `ui-number-input-group` (`[data-slot="number-input-group"]`): `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when read-only), `data-required` (Present when required), `data-scrubbing` (Present while a drag on the scrub area changes the value).
- `ui-number-input-control > input` (`[data-slot="number-input-control"]`): `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when read-only), `data-required` (Present when required), `data-scrubbing` (Present while a drag on the scrub area changes the value).
- `ui-number-input-increment > button` (`[data-slot="number-input-increment"]`): `data-disabled` (Present when the button can't step: it or the field is disabled, the field is read-only, or the value is at `max`), `data-readonly` (Present when read-only), `data-required` (Present when required), `data-scrubbing` (Present while a drag on the scrub area changes the value).
- `ui-number-input-decrement > button` (`[data-slot="number-input-decrement"]`): `data-disabled` (Present when the button can't step: it or the field is disabled, the field is read-only, or the value is at `min`), `data-readonly` (Present when read-only), `data-required` (Present when required), `data-at-bound`, `data-scrubbing` (Present while a drag on the scrub area changes the value).
- `ui-number-input-scrub-area` (`[data-slot="number-input-scrub-area"]`): `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when read-only), `data-required` (Present when required), `data-orientation` (Which way to drag), `data-scrubbing` (Present while a drag on the scrub area changes the value).
- `ui-number-input-scrub-area-cursor` (`[data-slot="number-input-scrub-area-cursor"]`): `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when read-only), `data-required` (Present when required), `data-scrubbing` (Present while a drag on the scrub area changes the value).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                        | Attribute         | Type                         | Default                                                        | What it does                                                                                   |
| ------------------------------ | ----------------- | ---------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `<ui-number-input>`            | `min`             | `number`                     |                                                                | The lowest value.                                                                              |
|                                | `max`             | `number`                     |                                                                | The highest value.                                                                             |
|                                | `step`            | `number`                     | `1, or the smallest percent a percent format shows, like 0.01` | How far one step moves.                                                                        |
|                                | `large-step`      | `number`                     | `10 steps`                                                     | How far Page Up, Page Down, and Shift with an arrow key, a button, the wheel or a scrub move.  |
|                                | `small-step`      | `number`                     | `a tenth of a step`                                            | How far Alt (Option on a Mac) with an arrow key, the wheel or a scrub moves, for fine changes. |
|                                | `locale`          | `string`                     |                                                                | The locale for formatting and reading typed numbers.                                           |
|                                | `wheel`           | `boolean`                    | `false`                                                        | Lets the mouse wheel step the value while the input has focus.                                 |
|                                | `disabled`        | `boolean`                    |                                                                | Disables it like a native control: it can't be focused or changed, and isn't submitted.        |
|                                | `read-only`       | `boolean`                    |                                                                | Keeps it focusable and submitted, but stops changes.                                           |
|                                | `required`        | `boolean`                    |                                                                | Blocks form submission while it's empty, with the browser's own message.                       |
|                                | `name`            | `string`                     |                                                                | The name it submits under.                                                                     |
|                                | `form`            | `string`                     |                                                                | The id of a form to belong to, when it isn't inside that form.                                 |
|                                | `debug`           | `boolean`                    |                                                                | Logs every change to the console, with its reason and what caused it.                          |
| `<ui-number-input-increment>`  | `disabled`        | `boolean`                    |                                                                | Turns off this button alone.                                                                   |
| `<ui-number-input-decrement>`  | `disabled`        | `boolean`                    |                                                                | Turns off this button alone.                                                                   |
| `<ui-number-input-scrub-area>` | `orientation`     | `"horizontal" \| "vertical"` | `"horizontal"`                                                 | Which way to drag: right and up increase.                                                      |
|                                | `pixels-per-step` | `number`                     | `2`                                                            | How far the pointer moves for one step, in CSS pixels.                                         |

## Example

In the ui-effect-sdk repository: `example/src/Combos.ts`, `example/src/Preferences.ts`, `example/src/Workspace.ts`.
