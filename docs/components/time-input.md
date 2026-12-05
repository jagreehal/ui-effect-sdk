---
title: Time Input
description: "Type a time one part at a time, on the clock your user's language uses."
---

# Time Input

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/time-input" // registers the elements
import { TimeInput, TimeInputSegment } from "ui-effect-sdk/time-input"
```

Type a time one part at a time, on the clock your user's language uses.

Use the following composition to build a `ui-time-input`:

```text
ui-time-input
├── ui-time-input-segment
│   └── input
└── ui-time-input-segment
```

`<ui-time-input>` renders a group with one `<ui-time-input-segment>` for each part of the time, and the text between them.

## Bindings

| Binding            | Element                   | Controlled by the Model                           |
| ------------------ | ------------------------- | ------------------------------------------------- |
| `TimeInput`        | `<ui-time-input>`         | `TimeInput.value`: `Schema.NullOr(Schema.String)` |
| `TimeInputSegment` | `<ui-time-input-segment>` | –                                                 |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-time-input` (`[data-slot="time-input"]`): `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when read-only), `data-required` (Present when required), `data-invalid` (Present while the time is before `min` or after `max`), `data-empty` (Present while every segment is empty).
- `ui-time-input-segment > input` or `ui-time-input-segment` (`[data-slot="time-input-segment"]`): `data-type` (The segment's unit, or `literal` for the text between segments), `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when read-only), `data-required` (Present when required), `data-invalid` (Present while the time is before `min` or after `max`), `data-empty` (Present while the segment is empty. It shows its placeholder).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element           | Attribute     | Type                                      | Default | What it does                                                          |
| ----------------- | ------------- | ----------------------------------------- | ------- | --------------------------------------------------------------------- |
| `<ui-time-input>` | `granularity` | `"day" \| "hour" \| "minute" \| "second"` | `"day"` | The smallest unit it shows.                                           |
|                   | `hour-cycle`  | `number`                                  |         | A 12 or 24 hour clock for the time.                                   |
|                   | `min`         | `string`                                  |         | The earliest value, as an ISO date or date and time.                  |
|                   | `max`         | `string`                                  |         | The latest value.                                                     |
|                   | `locale`      | `string`                                  |         | The language whose order, separators and clock it shows.              |
|                   | `disabled`    | `boolean`                                 |         | Whether it can't be used.                                             |
|                   | `read-only`   | `boolean`                                 |         | Whether the value can be seen but not changed.                        |
|                   | `required`    | `boolean`                                 |         | Whether a value must be entered before its form submits.              |
|                   | `name`        | `string`                                  |         | The name the value submits under.                                     |
|                   | `form`        | `string`                                  |         | The id of the form it belongs to, when it isn't inside it.            |
|                   | `debug`       | `boolean`                                 |         | Logs every change to the console, with its reason and what caused it. |
