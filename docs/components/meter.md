---
title: Meter
description: "Show a measurement within a known range, such as storage used or an account quota."
---

# Meter

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/meter" // registers the elements
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue
} from "ui-effect-sdk/meter"
```

Show a measurement within a known range, such as storage used or an account quota.

Use the following composition to build a `ui-meter`:

```text
ui-meter
├── ui-meter-label
├── ui-meter-value
└── ui-meter-track
    └── ui-meter-indicator
```

- `ui-meter` holds the value and range.
- `ui-meter-label` gives it a visible name. You can use `aria-label` on the root instead.
- `ui-meter-value` displays the formatted value.
- `ui-meter-track` gives the bar its size, and `ui-meter-indicator` fills it.

The value is already part of the root's accessible description. The visible value is hidden from screen readers to avoid reading it twice.

## Bindings

| Binding          | Element                | Controlled by the Model |
| ---------------- | ---------------------- | ----------------------- |
| `Meter`          | `<ui-meter>`           | –                       |
| `MeterTrack`     | `<ui-meter-track>`     | –                       |
| `MeterIndicator` | `<ui-meter-indicator>` | –                       |
| `MeterLabel`     | `<ui-meter-label>`     | –                       |
| `MeterValue`     | `<ui-meter-value>`     | –                       |

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element      | Attribute | Type      | Default | What it does                                                          |
| ------------ | --------- | --------- | ------- | --------------------------------------------------------------------- |
| `<ui-meter>` | `min`     | `number`  | `0`     | The lowest value.                                                     |
|              | `max`     | `number`  | `100`   | The highest value.                                                    |
|              | `locale`  | `string`  |         | The locale the value is formatted in.                                 |
|              | `value`   | `number`  |         | The reading, between `min` and `max`.                                 |
|              | `debug`   | `boolean` |         | Logs every change to the console, with its reason and what caused it. |
