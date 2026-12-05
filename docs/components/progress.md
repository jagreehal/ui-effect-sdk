---
title: Progress
description: "Show a task’s progress, or an indeterminate state while its progress is unknown."
---

# Progress

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/progress" // registers the elements
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue
} from "ui-effect-sdk/progress"
```

Show a task’s progress, or an indeterminate state while its progress is unknown.

Use the following composition to build a `ui-progress`:

```text
ui-progress
├── ui-progress-label
├── ui-progress-value
└── ui-progress-track
    └── ui-progress-indicator
```

- `ui-progress` holds the value and range.
- `ui-progress-label` gives it a visible name. You can use `aria-label` on the root instead.
- `ui-progress-value` displays the formatted value.
- `ui-progress-track` gives the bar its size, and `ui-progress-indicator` fills it.

The value is already part of the root's accessible description. The visible value is hidden from screen readers to avoid reading it twice.

## Bindings

| Binding             | Element                   | Controlled by the Model |
| ------------------- | ------------------------- | ----------------------- |
| `Progress`          | `<ui-progress>`           | –                       |
| `ProgressTrack`     | `<ui-progress-track>`     | –                       |
| `ProgressIndicator` | `<ui-progress-indicator>` | –                       |
| `ProgressLabel`     | `<ui-progress-label>`     | –                       |
| `ProgressValue`     | `<ui-progress-value>`     | –                       |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-progress` (`[data-slot="progress"]`): `data-indeterminate` (Present while the value is null: the task is under way, but how far is unknown), `data-progressing` (Present while the value is below `max`), `data-complete` (Present once the value reaches `max`).
- `ui-progress-track` (`[data-slot="progress-track"]`): `data-indeterminate` (Present while the value is null: the task is under way, but how far is unknown), `data-progressing` (Present while the value is below `max`), `data-complete` (Present once the value reaches `max`).
- `ui-progress-indicator` (`[data-slot="progress-indicator"]`): `data-indeterminate` (Present while the value is null: the task is under way, but how far is unknown), `data-progressing` (Present while the value is below `max`), `data-complete` (Present once the value reaches `max`).
- `ui-progress-label` (`[data-slot="progress-label"]`): `data-indeterminate` (Present while the value is null: the task is under way, but how far is unknown), `data-progressing` (Present while the value is below `max`), `data-complete` (Present once the value reaches `max`).
- `ui-progress-value` (`[data-slot="progress-value"]`): `data-indeterminate` (Present while the value is null: the task is under way, but how far is unknown), `data-progressing` (Present while the value is below `max`), `data-complete` (Present once the value reaches `max`).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element         | Attribute | Type      | Default | What it does                                                          |
| --------------- | --------- | --------- | ------- | --------------------------------------------------------------------- |
| `<ui-progress>` | `min`     | `number`  | `0`     | The lowest value.                                                     |
|                 | `max`     | `number`  | `100`   | The highest value.                                                    |
|                 | `locale`  | `string`  |         | The locale the value is formatted in.                                 |
|                 | `value`   | `number`  | `null`  | How far the task has come, between `min` and `max`.                   |
|                 | `debug`   | `boolean` |         | Logs every change to the console, with its reason and what caused it. |
