---
title: Label
description: "Name any control with a label, and let a press on the label reach it."
---

# Label

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/label" // registers the elements
import { Label } from "ui-effect-sdk/label"
```

Name any control with a label, and let a press on the label reach it.

## Bindings

| Binding | Element      | Controlled by the Model |
| ------- | ------------ | ----------------------- |
| `Label` | `<ui-label>` | –                       |

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element      | Attribute | Type      | Default | What it does                                                          |
| ------------ | --------- | --------- | ------- | --------------------------------------------------------------------- |
| `<ui-label>` | `debug`   | `boolean` |         | Logs every change to the console, with its reason and what caused it. |
