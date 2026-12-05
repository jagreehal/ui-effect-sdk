---
title: Resizable
description: "Resize, collapse, and save panel layouts with pointer and keyboard controls."
---

# Resizable

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/resizable" // registers the elements
import {
  Resizable,
  ResizableHandle,
  ResizablePanel
} from "ui-effect-sdk/resizable"
```

Resize, collapse, and save panel layouts with pointer and keyboard controls.

Use the following composition to build a `ui-resizable`:

```text
ui-resizable
├── ui-resizable-panel
├── ui-resizable-handle
└── ui-resizable-panel
```

Put a handle between the panels you want to resize, and name it with `aria-label`, like "Resize files". The group lays its panels out in a row, so give it a size, and each panel's size is a percentage of the space the panels share. A group can sit inside a panel, like an editor above a terminal.

## Bindings

| Binding           | Element                 | Controlled by the Model                           |
| ----------------- | ----------------------- | ------------------------------------------------- |
| `Resizable`       | `<ui-resizable>`        | `Resizable.layout`: `Schema.Array(Schema.Finite)` |
| `ResizablePanel`  | `<ui-resizable-panel>`  | –                                                 |
| `ResizableHandle` | `<ui-resizable-handle>` | –                                                 |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-resizable` (`[data-slot="resizable"]`): `data-orientation` (The group's direction, on every part. A handle's own `aria-orientation` is the other one, since it runs across the group), `data-disabled` (Present when the group, or this handle, is disabled), `data-dragging` (Present while a handle of the group is being dragged).
- `ui-resizable-panel` (`[data-slot="resizable-panel"]`): `data-orientation` (The group's direction, on every part. A handle's own `aria-orientation` is the other one, since it runs across the group), `data-collapsed` (Present while a collapsible panel is collapsed).
- `ui-resizable-handle` (`[data-slot="resizable-handle"]`): `data-orientation` (The group's direction, on every part. A handle's own `aria-orientation` is the other one, since it runs across the group), `data-disabled` (Present when the group, or this handle, is disabled), `data-dragging` (Present while this handle is being dragged), `data-hovering` (Present while the pointer is over the handle or within its hit area, which reaches past the handle itself).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                 | Attribute        | Type                                                      | Default        | What it does                                                                                                                                                              |
| ----------------------- | ---------------- | --------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-resizable>`        | `orientation`    | `"horizontal" \| "vertical"`                              | `"horizontal"` | The direction panels are laid out in.                                                                                                                                     |
|                         | `disabled`       | `boolean`                                                 |                | Stops every handle: no drags, no keys, and handles leave the tab order.                                                                                                   |
|                         | `step`           | `number`                                                  | `1`            | How far an arrow key moves a handle, in percent.                                                                                                                          |
|                         | `large-step`     | `number`                                                  | `10`           | How far Shift with an arrow key moves a handle, in percent.                                                                                                               |
|                         | `auto-save-id`   | `string`                                                  |                | Saves the layout when an interaction completes and restores it on the next visit, under this key.                                                                         |
|                         | `debug`          | `boolean`                                                 |                | Logs every change to the console, with its reason and what caused it.                                                                                                     |
| `<ui-resizable-panel>`  | `id`             | `string`                                                  |                | Identifies the panel for the controller, `aria-controls` and saved layouts.                                                                                               |
|                         | `default-size`   | `number \| `${number}px` \| `${number}rem`\|`${number}%`` |                | Where the panel starts, in percent or with a unit, like `30` or `"240px"`.                                                                                                |
|                         | `min-size`       | `number \| `${number}px` \| `${number}rem`\|`${number}%`` | `0`            | The smallest the panel gets while open.                                                                                                                                   |
|                         | `max-size`       | `number \| `${number}px` \| `${number}rem`\|`${number}%`` | `100`          | The largest the panel gets.                                                                                                                                               |
|                         | `collapsible`    | `boolean`                                                 |                | Lets the panel collapse below its minimum to `collapsedSize`: by dragging past half the way there, with Enter or a double-click on its handle, or through the controller. |
|                         | `collapsed-size` | `number \| `${number}px` \| `${number}rem`\|`${number}%`` | `0`            | The size a collapsible panel collapses to.                                                                                                                                |
| `<ui-resizable-handle>` | `disabled`       | `boolean`                                                 |                | Stops this handle: no drags and no keys, and it leaves the tab order.                                                                                                     |
