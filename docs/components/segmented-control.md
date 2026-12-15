---
title: Segmented Control
description: "Pick one of a few options from a row of buttons, with an indicator that slides to the choice."
---

# Segmented Control

<!-- Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/segmented-control" // registers the elements
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem
} from "ui-effect-sdk/segmented-control"
```

Pick one of a few options from a row of buttons, with an indicator that slides to the choice.

Use the following composition to build a `ui-segmented-control`:

```text
ui-segmented-control
├── ui-segmented-control-indicator
├── ui-segmented-control-item
└── ui-segmented-control-item
```

Give each item a `value`. The control's value is the checked item's value, and the indicator sits behind that item. Values are strings, so for numbers, like a range of days, pass `String(days)` and turn the new value back with `Number(value)`.

## Bindings

| Binding                     | Element                            | Controlled by the Model                                  |
| --------------------------- | ---------------------------------- | -------------------------------------------------------- |
| `SegmentedControl`          | `<ui-segmented-control>`           | `SegmentedControl.value`: `Schema.NullOr(Schema.String)` |
| `SegmentedControlItem`      | `<ui-segmented-control-item>`      | –                                                        |
| `SegmentedControlIndicator` | `<ui-segmented-control-indicator>` | –                                                        |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-segmented-control`: `data-orientation` (Which way the items run), `data-readonly` (Present when the control is read-only), `data-required` (Present when the control is required), `data-disabled` (Present when disabled, by its own prop, the control or a `<fieldset>`).
- `ui-segmented-control-item`: `data-checked` (Present on the checked item), `data-readonly` (Present when the control is read-only), `data-required` (Present when the control is required), `data-unchecked` (Present on items that aren't checked), `data-disabled` (Present when disabled, by its own prop, the control or a `<fieldset>`).
- `ui-segmented-control-indicator`: `data-orientation` (Which way the items run), `data-activation-direction`, `data-visible` (Present once the indicator has a position. Its variables are unset until then).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                            | Attribute      | Type                         | Default        | What it does                                                                                                         |
| ---------------------------------- | -------------- | ---------------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------- |
| `<ui-segmented-control>`           | `disabled`     | `boolean`                    |                | Disables every item: they can't be focused or changed, and the value isn't submitted.                                |
|                                    | `read-only`    | `boolean`                    |                | Keeps the items focusable and the value submitted, but stops changes.                                                |
|                                    | `required`     | `boolean`                    |                | Blocks form submission until an item is checked, with the browser's own message.                                     |
|                                    | `name`         | `string`                     |                | The name the value submits under.                                                                                    |
|                                    | `form`         | `string`                     |                | The id of a form to belong to, when the segmented control isn't inside that form.                                    |
|                                    | `loop`         | `boolean`                    | `true`         | Whether arrow keys wrap from the last item to the first.                                                             |
|                                    | `orientation`  | `"horizontal" \| "vertical"` | `"horizontal"` | Which way the items run, for styling and for screen readers.                                                         |
|                                    | `debug`        | `boolean`                    |                | Logs every change to the console, with its reason and what caused it.                                                |
| `<ui-segmented-control-item>`      | `value`        | `string`                     |                | What the group's value becomes when this item is checked.                                                            |
|                                    | `disabled`     | `boolean`                    |                | Skips the item, like a disabled native radio: arrow keys pass it and it can't be focused or checked.                 |
| `<ui-segmented-control-indicator>` | `follow-hover` | `boolean`                    |                | Whether it follows the item under the pointer, and goes back to the checked one when the pointer leaves the control. |
