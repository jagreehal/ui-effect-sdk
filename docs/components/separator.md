---
title: Separator
description: "Divide groups of content with a horizontal or vertical line."
---

# Separator

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/separator" // registers the elements
import { Separator } from "ui-effect-sdk/separator"
```

Divide groups of content with a horizontal or vertical line.

## Bindings

| Binding     | Element          | Controlled by the Model |
| ----------- | ---------------- | ----------------------- |
| `Separator` | `<ui-separator>` | –                       |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-separator` (`[data-slot="separator"]`): `data-orientation` (Which way the line runs).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element          | Attribute     | Type                         | Default        | What it does                                                                                     |
| ---------------- | ------------- | ---------------------------- | -------------- | ------------------------------------------------------------------------------------------------ |
| `<ui-separator>` | `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Which way the line runs.                                                                         |
|                  | `decorative`  | `boolean`                    | `false`        | Hides the separator from assistive technology with `role="none"`, for a line that's only visual. |
|                  | `debug`       | `boolean`                    |                | Logs every change to the console, with its reason and what caused it.                            |
