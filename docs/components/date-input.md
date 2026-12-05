---
title: Date Input
description: "Type a date one part at a time, in the order your user's language writes it."
---

# Date Input

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/date-input" // registers the elements
import { DateInput, DateInputSegment } from "ui-effect-sdk/date-input"
```

Type a date one part at a time, in the order your user's language writes it.

Use the following composition to build a `ui-date-input`:

```text
ui-date-input
├── ui-date-input-segment
│   └── input
└── ui-date-input-segment
```

`<ui-date-input>` renders a group with one `<ui-date-input-segment>` for each part of the date: month, day and year in English, day, month and year in German. Each segment you type in holds an `<input>`. The slashes or dots between them are segments too, as plain text. The input renders its segments for you; give it a `<template>` only to change them, as in [Custom Rendering](#custom-rendering).

## Bindings

| Binding            | Element                   | Controlled by the Model                           |
| ------------------ | ------------------------- | ------------------------------------------------- |
| `DateInput`        | `<ui-date-input>`         | `DateInput.value`: `Schema.NullOr(Schema.String)` |
| `DateInputSegment` | `<ui-date-input-segment>` | –                                                 |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-date-input` (`[data-slot="date-input"]`): `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when read-only), `data-required` (Present when required), `data-invalid` (Present while the date is before `min`, after `max` or unavailable), `data-empty` (Present while every segment is empty).
- `ui-date-input-segment > input` or `ui-date-input-segment` (`[data-slot="date-input-segment"]`): `data-type` (The segment's unit, or `literal` for the text between segments), `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when read-only), `data-required` (Present when required), `data-invalid` (Present while the date is before `min`, after `max` or unavailable), `data-empty` (Present while the segment is empty. It shows its placeholder).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element           | Attribute     | Type                                      | Default | What it does                                                                                          |
| ----------------- | ------------- | ----------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------- |
| `<ui-date-input>` | `granularity` | `"day" \| "hour" \| "minute" \| "second"` | `"day"` | The smallest unit it shows.                                                                           |
|                   | `hour-cycle`  | `number`                                  |         | A 12 or 24 hour clock for the time.                                                                   |
|                   | `min`         | `string`                                  |         | The earliest value, as an ISO date or date and time.                                                  |
|                   | `max`         | `string`                                  |         | The latest value.                                                                                     |
|                   | `unavailable` | `string`                                  |         | Dates that can't be chosen, as in Calendar: ISO dates, `{ from, to }` ranges, weekdays or a function. |
|                   | `locale`      | `string`                                  |         | The language whose order, separators and clock it shows.                                              |
|                   | `disabled`    | `boolean`                                 |         | Whether it can't be used.                                                                             |
|                   | `read-only`   | `boolean`                                 |         | Whether the value can be seen but not changed.                                                        |
|                   | `required`    | `boolean`                                 |         | Whether a value must be entered before its form submits.                                              |
|                   | `name`        | `string`                                  |         | The name the value submits under.                                                                     |
|                   | `form`        | `string`                                  |         | The id of the form it belongs to, when it isn't inside it.                                            |
|                   | `debug`       | `boolean`                                 |         | Logs every change to the console, with its reason and what caused it.                                 |
