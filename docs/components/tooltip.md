---
title: Tooltip
description: "Name a control or add a short hint on hover and keyboard focus."
---

# Tooltip

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/tooltip" // registers the elements
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger
} from "ui-effect-sdk/tooltip"
```

Name a control or add a short hint on hover and keyboard focus.

Use the following composition to build a `ui-tooltip`:

```text
ui-tooltip
├── ui-tooltip-trigger
│   └── button
└── ui-tooltip-content
    ├── ui-tooltip-arrow
    └── ui-tooltip-shortcut
```

Wrap the trigger and its hint in a tooltip. The trigger wraps your own `<button>` or link, so it keeps everything a native button does. The arrow and the shortcut are optional.

The content has the `tooltip` role, and it's in the page from the start, hidden, so it names or describes its trigger before focus reaches it. It names a trigger without a name of its own, like a button with only an icon, and describes any other: one with text, an `aria-label` or a `title`. `type="label"` or `type="description"` overrides the guess. Keep it to plain text: a tooltip can't be focused, so links or buttons inside it can't be reached. For anything interactive, use a Popover or a Hover Card.

## Bindings

| Binding           | Element                 | Controlled by the Model          |
| ----------------- | ----------------------- | -------------------------------- |
| `Tooltip`         | `<ui-tooltip>`          | `Tooltip.open`: `Schema.Boolean` |
| `TooltipTrigger`  | `<ui-tooltip-trigger>`  | –                                |
| `TooltipContent`  | `<ui-tooltip-content>`  | –                                |
| `TooltipArrow`    | `<ui-tooltip-arrow>`    | –                                |
| `TooltipShortcut` | `<ui-tooltip-shortcut>` | –                                |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-tooltip-content` (`[data-slot="tooltip-content"]`): `data-closed` (Present while the tooltip is closed, including while it animates out), `data-open` (Present while the tooltip is open), `data-starting-style` (Present for the first frame. Style the state you animate from), `data-ending-style` (Present while the tooltip animates out. Style the state you animate to), `data-side` (Where the tooltip ended up, after flipping away from edges. Set on the arrow too), `data-align` (How the tooltip lines up with its trigger).
- `ui-tooltip-arrow` (`[data-slot="tooltip-arrow"]`): `data-closed` (Present while the tooltip is closed, including while it animates out), `data-open` (Present while the tooltip is open), `data-side` (Where the tooltip ended up, after flipping away from edges. Set on the arrow too), `data-align` (How the tooltip lines up with its trigger), `data-arrow-clamped` (Present on the arrow when it stops short of the middle of the trigger, held back by `arrowPadding`).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                 | Attribute           | Type                                                                                           | Default    | What it does                                                                                                                                              |
| ----------------------- | ------------------- | ---------------------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-tooltip>`          | `container`         | `string`                                                                                       |            | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                              |
|                         | `delay`             | `number`                                                                                       | `600`      | Milliseconds the pointer rests on the trigger before the tooltip opens.                                                                                   |
|                         | `close-delay`       | `number`                                                                                       | `0`        | Milliseconds before the tooltip closes once the pointer leaves the trigger and the tooltip.                                                               |
|                         | `disabled`          | `boolean`                                                                                      | `false`    | Stops the tooltip from opening.                                                                                                                           |
|                         | `toggleable`        | `boolean`                                                                                      | `false`    | Whether pressing the trigger opens and closes the tooltip, so touch screens can show it too.                                                              |
|                         | `close-on-press`    | `boolean`                                                                                      | `true`     | Whether pressing the trigger closes the tooltip.                                                                                                          |
|                         | `type`              | `"label" \| "description"`                                                                     |            | Whether the tooltip names its trigger (`"label"`) or adds a description to it (`"description"`).                                                          |
|                         | `shortcut`          | `string`                                                                                       |            | The keyboard shortcut of what the trigger does, like `"mod+s"`, as a hint.                                                                                |
|                         | `debug`             | `boolean`                                                                                      |            | Logs every change to the console, with its reason and what caused it.                                                                                     |
| `<ui-tooltip-content>`  | `side`              | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | `"top"`    | Which side of the anchor the popup opens on.                                                                                                              |
|                         | `align`             | `"center" \| "start" \| "end"`                                                                 | `"center"` | How the popup lines up with the anchor along that side.                                                                                                   |
|                         | `side-offset`       | `number`                                                                                       | `4`        | Gap between the anchor and the popup, in pixels.                                                                                                          |
|                         | `align-offset`      | `number`                                                                                       | `0`        | Shift along the anchor, in pixels.                                                                                                                        |
|                         | `collision-padding` | `number`                                                                                       | `8`        | Space to keep from the viewport edges, in pixels.                                                                                                         |
|                         | `container`         | `string`                                                                                       |            | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                              |
|                         | `arrow-padding`     | `number`                                                                                       | `6`        | Space to keep between the arrow and the popup's corners, in pixels.                                                                                       |
|                         | `anchor`            | `string`                                                                                       |            | Positions the popup against this instead of its trigger: an element, a CSS selector, a point like `{ x, y }`, or anything with `getBoundingClientRect()`. |
| `<ui-tooltip-shortcut>` | `shortcut`          | `string`                                                                                       |            | The keys to show, like `"mod+s"`.                                                                                                                         |
