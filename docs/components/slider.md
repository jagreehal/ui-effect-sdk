---
title: Slider
description: "Adjust a number or a range with draggable thumbs and keyboard controls."
---

# Slider

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/slider" // registers the elements
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderThumbInput,
  SliderTrack,
  SliderValue
} from "ui-effect-sdk/slider"
```

Adjust a number or a range with draggable thumbs and keyboard controls.

Use the following composition to build a `ui-slider`:

```text
ui-slider
├── ui-slider-value
└── ui-slider-control
    └── ui-slider-track
        ├── ui-slider-indicator
        └── ui-slider-thumb
```

A control handles presses around the track. Put a thumb on that track for each value.

- **ui-slider** holds the value and is a group around the thumbs.
- **ui-slider-control** is where presses land. Pressing it moves the nearest thumb and starts a drag. Give it some height around a thin track.
- **ui-slider-track** is the rail the thumbs move along. Thumbs and the indicator are placed in percentages of it with inline styles, so give it a size. It's the positioned box.
- **ui-slider-indicator** fills the track up to a single thumb, or between the first and last thumb of a range.
- **ui-slider-thumb** is what you drag. Give each one a size.
- **ui-slider-value** shows the formatted value, and a range joined with an en dash. It's optional.

Each thumb renders a visually hidden `<input type="range">` inside itself. That input is what takes focus, so
screen readers on phones adjust it with their own gestures. Style focus on the thumb with `:has(:focus-visible)`.
`<ui-slider>` is form-associated, so it is what the form sees. An empty `<ui-slider-value>` shows the
formatted value.

A single thumb is named by a `ui-field-label` in a `ui-field`, or by `aria-label` on the thumb. In a range, give
each thumb its own `aria-label`, like "Minimum price", and name the group with a `ui-field-label` or
`aria-label` on the slider.

## Bindings

| Binding            | Element                   | Controlled by the Model                                                      |
| ------------------ | ------------------------- | ---------------------------------------------------------------------------- |
| `Slider`           | `<ui-slider>`             | `Slider.value`: `Schema.Union([Schema.Finite, Schema.Array(Schema.Finite)])` |
| `SliderControl`    | `<ui-slider-control>`     | –                                                                            |
| `SliderTrack`      | `<ui-slider-track>`       | –                                                                            |
| `SliderIndicator`  | `<ui-slider-indicator>`   | –                                                                            |
| `SliderThumb`      | `<ui-slider-thumb>`       | –                                                                            |
| `SliderThumbInput` | `<ui-slider-thumb-input>` | –                                                                            |
| `SliderValue`      | `<ui-slider-value>`       | –                                                                            |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-slider` (`[data-slot="slider"]`): `data-orientation` (The slider's axis), `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-dragging` (Present while a thumb is being dragged).
- `ui-slider-control` (`[data-slot="slider-control"]`): `data-orientation` (The slider's axis), `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-dragging` (Present while a thumb is being dragged).
- `ui-slider-track` (`[data-slot="slider-track"]`): `data-orientation` (The slider's axis), `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-dragging` (Present while a thumb is being dragged).
- `ui-slider-indicator` (`[data-slot="slider-indicator"]`): `data-orientation` (The slider's axis), `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-dragging` (Present while a thumb is being dragged).
- `ui-slider-thumb` (`[data-slot="slider-thumb"]`): `data-orientation` (The slider's axis), `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-index` (Which value the thumb shows, from 0), `data-dragging` (Present while this thumb is being dragged).
- `ui-slider-value` (`[data-slot="slider-value"]`): `data-orientation` (The slider's axis), `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-dragging` (Present while a thumb is being dragged).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element             | Attribute                  | Type                         | Default        | What it does                                                                                            |
| ------------------- | -------------------------- | ---------------------------- | -------------- | ------------------------------------------------------------------------------------------------------- |
| `<ui-slider>`       | `min`                      | `number`                     | `0`            | The lowest value.                                                                                       |
|                     | `max`                      | `number`                     | `100`          | The highest value.                                                                                      |
|                     | `step`                     | `number`                     | `1`            | How far one step moves, from `min`.                                                                     |
|                     | `large-step`               | `number`                     | `10 steps`     | How far Page Up, Page Down and Shift with an arrow key move.                                            |
|                     | `min-steps-between-thumbs` | `number`                     | `0`            | How many steps apart neighbouring thumbs stay.                                                          |
|                     | `orientation`              | `"horizontal" \| "vertical"` | `"horizontal"` | The slider's axis.                                                                                      |
|                     | `thumb-alignment`          | `"center" \| "edge"`         | `"center"`     | Where a thumb sits on its value.                                                                        |
|                     | `disabled`                 | `boolean`                    |                | Disables it like a native control: thumbs can't be focused or moved, and nothing is submitted.          |
|                     | `read-only`                | `boolean`                    |                | Keeps it focusable and submitted, but stops drags, keys and screen reader adjustments from changing it. |
|                     | `required`                 | `boolean`                    |                | Marks it required, with `data-required`.                                                                |
|                     | `name`                     | `string`                     |                | The name it submits under: the number, or a range as `"start/end"`.                                     |
|                     | `form`                     | `string`                     |                | The id of a form to belong to, when it isn't inside that form.                                          |
|                     | `locale`                   | `string`                     |                | The locale values are formatted in.                                                                     |
|                     | `debug`                    | `boolean`                    |                | Logs every change to the console, with its reason and what caused it.                                   |
| `<ui-slider-thumb>` | `index`                    | `number`                     | `0`            | Which value the thumb shows, from 0.                                                                    |

## Example

In the ui-effect-sdk repository: `example/src/Payment.ts`.
