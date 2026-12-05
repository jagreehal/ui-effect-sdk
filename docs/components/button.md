---
title: Button
description: "Run an action, show that it's working, and keep it reachable when disabled."
---

# Button

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/button" // registers the elements
import { Button } from "ui-effect-sdk/button"
```

Run an action, show that it's working, and keep it reachable when disabled.

## Bindings

| Binding  | Element       | Controlled by the Model |
| -------- | ------------- | ----------------------- |
| `Button` | `<ui-button>` | –                       |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-button > a` or `ui-button > button` (`[data-slot="button"]`): `data-pending` (Present while the Promise its press handler returned is running), `data-disabled` (Present when disabled).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element       | Attribute                 | Type      | Default     | What it does                                                                                                                                                                    |
| ------------- | ------------------------- | --------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-button>` | `disabled`                | `boolean` | `false`     | Stops presses.                                                                                                                                                                  |
|               | `focusable-when-disabled` | `boolean` | `false`     | Keeps a disabled button in the tab order with `aria-disabled` instead of the native attribute, so it can hold focus while it becomes disabled and host a tooltip that says why. |
|               | `pending-announcement`    | `string`  | `"Loading"` | What screen readers hear once the button has been pending for a second, so a slow action doesn't pass in silence.                                                               |
|               | `debug`                   | `boolean` |             | Logs every change to the console, with its reason and what caused it.                                                                                                           |
