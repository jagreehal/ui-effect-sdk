---
title: Waterfall
description: "Show a trace or a page's requests as bars on a shared time axis, with spans that expand to show what they started."
---

# Waterfall

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/waterfall" // registers the elements
import {
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallIndicator,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
  WaterfallTick
} from "ui-effect-sdk/waterfall"
```

Show a trace or a page's requests as bars on a shared time axis, with spans that expand to show what they started.

Use the following composition to build a `ui-waterfall`:

```text
ui-waterfall
├── ui-waterfall-header-row
│   ├── ui-waterfall-column-header
│   └── ui-waterfall-column-header
│       ├── ui-waterfall-axis
│       │   └── ui-waterfall-tick
│       └── ui-waterfall-mark
├── ui-waterfall-row
│   ├── ui-waterfall-row-header
│   │   └── ui-waterfall-indicator
│   ├── ui-waterfall-cell
│   └── ui-waterfall-bar
└── ui-waterfall-row
    ├── ui-waterfall-row-header
    └── ui-waterfall-bar
```

Pass every span as `items` and write a `ui-waterfall-row` for each with the span's `value`. The rows are flat siblings: the waterfall reads each one's level, place among its siblings and children from `items`. Give the waterfall an accessible name.

`ui-waterfall-row-header` names the span, and holds the `ui-waterfall-indicator` of a span with children. `ui-waterfall-bar` is the cell on the time axis. `ui-waterfall-cell` is any other column, like a status or a size. The header row, the axis and marks are optional.

## Bindings

| Binding                 | Element                        | Controlled by the Model                                                                                  |
| ----------------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `Waterfall`             | `<ui-waterfall>`               | `Waterfall.value`: `Schema.NullOr(Schema.String)`<br>`Waterfall.expanded`: `Schema.Array(Schema.String)` |
| `WaterfallHeaderRow`    | `<ui-waterfall-header-row>`    | –                                                                                                        |
| `WaterfallColumnHeader` | `<ui-waterfall-column-header>` | –                                                                                                        |
| `WaterfallAxis`         | `<ui-waterfall-axis>`          | –                                                                                                        |
| `WaterfallTick`         | `<ui-waterfall-tick>`          | –                                                                                                        |
| `WaterfallMark`         | `<ui-waterfall-mark>`          | –                                                                                                        |
| `WaterfallRow`          | `<ui-waterfall-row>`           | –                                                                                                        |
| `WaterfallRowHeader`    | `<ui-waterfall-row-header>`    | –                                                                                                        |
| `WaterfallIndicator`    | `<ui-waterfall-indicator>`     | –                                                                                                        |
| `WaterfallCell`         | `<ui-waterfall-cell>`          | –                                                                                                        |
| `WaterfallBar`          | `<ui-waterfall-bar>`           | –                                                                                                        |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-waterfall-mark` (`[data-slot="waterfall-mark"]`): `data-outside` (Present while the mark's time is outside the range, so it doesn't show on the axis).
- `ui-waterfall-row` (`[data-slot="waterfall-row"]`): `data-level` (The span's depth, from 1 at the top level. Also in the `--waterfall-level` variable), `data-branch` (Present on a span with children), `data-expanded` (Present while a span with children is expanded), `data-selected` (Present on the selected span's row and its parts).
- `ui-waterfall-row-header` (`[data-slot="waterfall-row-header"]`): `data-level` (The span's depth, from 1 at the top level. Also in the `--waterfall-level` variable), `data-branch` (Present on a span with children), `data-expanded` (Present while a span with children is expanded), `data-selected` (Present on the selected span's row and its parts).
- `ui-waterfall-indicator` (`[data-slot="waterfall-indicator"]`): `data-level` (The span's depth, from 1 at the top level. Also in the `--waterfall-level` variable), `data-branch` (Present on a span with children), `data-expanded` (Present while a span with children is expanded).
- `ui-waterfall-cell` (`[data-slot="waterfall-cell"]`): `data-level` (The span's depth, from 1 at the top level. Also in the `--waterfall-level` variable), `data-branch` (Present on a span with children), `data-expanded` (Present while a span with children is expanded), `data-selected` (Present on the selected span's row and its parts).
- `ui-waterfall-bar` (`[data-slot="waterfall-bar"]`): `data-level` (The span's depth, from 1 at the top level. Also in the `--waterfall-level` variable), `data-branch` (Present on a span with children), `data-expanded` (Present while a span with children is expanded), `data-selected` (Present on the selected span's row and its parts).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element               | Attribute   | Type      | Default | What it does                                                          |
| --------------------- | ----------- | --------- | ------- | --------------------------------------------------------------------- |
| `<ui-waterfall>`      | `locale`    | `string`  |         | The locale times are formatted in.                                    |
|                       | `debug`     | `boolean` |         | Logs every change to the console, with its reason and what caused it. |
| `<ui-waterfall-axis>` | `max-ticks` | `number`  | `6`     | The most ticks the axis shows.                                        |
| `<ui-waterfall-tick>` | `time`      | `number`  |         | The moment it marks, in milliseconds.                                 |
| `<ui-waterfall-mark>` | `time`      | `number`  |         | The moment it marks, in milliseconds.                                 |
| `<ui-waterfall-row>`  | `value`     | `string`  |         | The value of the span the row shows.                                  |
