---
title: Scroll Area
description: "Add styled scrollbars, edge indicators, and follow-to-end behavior to native scrolling."
---

# Scroll Area

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/scroll-area" // registers the elements
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaScrollToEnd,
  ScrollAreaThumb,
  ScrollAreaViewport
} from "ui-effect-sdk/scroll-area"
```

Add styled scrollbars, edge indicators, and follow-to-end behavior to native scrolling.

Use the following composition to build a `ui-scroll-area`:

```text
ui-scroll-area
├── ui-scroll-area-viewport
│   └── ui-scroll-area-content
└── ui-scroll-area-scrollbar
    └── ui-scroll-area-thumb
```

Put the content inside a viewport, then add a scrollbar for each axis you want to style.

The viewport is the real scroller. Give the root a size, and the viewport the root's full width and height. Scrollbars sit over the viewport's edges. A thumb appears when its axis overflows; [`type`](#when-scrollbars-show) controls when the scrollbar is visible. Render only the scrollbars you want: with none, the browser's own scrollbars stay.

The scroll-to-end part wraps your own `<button>`, so it keeps everything a native button does. The other parts are the elements themselves, and display as blocks.

## Bindings

| Binding                 | Element                          | Controlled by the Model |
| ----------------------- | -------------------------------- | ----------------------- |
| `ScrollArea`            | `<ui-scroll-area>`               | –                       |
| `ScrollAreaViewport`    | `<ui-scroll-area-viewport>`      | –                       |
| `ScrollAreaContent`     | `<ui-scroll-area-content>`       | –                       |
| `ScrollAreaScrollbar`   | `<ui-scroll-area-scrollbar>`     | –                       |
| `ScrollAreaThumb`       | `<ui-scroll-area-thumb>`         | –                       |
| `ScrollAreaCorner`      | `<ui-scroll-area-corner>`        | –                       |
| `ScrollAreaScrollToEnd` | `<ui-scroll-area-scroll-to-end>` | –                       |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-scroll-area` (`[data-slot="scroll-area"]`): `data-overflow-x` (Present while the content is wider than the viewport), `data-overflow-y` (Present while the content is taller than the viewport), `data-at-start` (Present while the view is at the start: the top, or the inline start when only the horizontal axis overflows. Also when nothing overflows), `data-at-end` (Present while the view is at the end: the bottom, or the inline end when only the horizontal axis overflows), `data-at-x-start` (Present while the view is at the inline start, within a pixel), `data-at-x-end` (Present while the view is at the inline end, within a pixel), `data-at-y-start` (Present while the view is at the top, within a pixel), `data-at-y-end` (Present while the view is at the bottom, within a pixel), `data-scrolling` (Present while the user scrolls, and for a moment after. Keeping the end in view doesn't count), `data-hovering` (Present while a mouse or pen is over the scroll area), `data-sticking` (Present while the view follows the end as content grows, with `stickToEnd`).
- `ui-scroll-area-viewport` (`[data-slot="scroll-area-viewport"]`): `data-overflow-y` (Present while the content is taller than the viewport), `data-at-start` (Present while the view is at the start: the top, or the inline start when only the horizontal axis overflows. Also when nothing overflows), `data-at-end` (Present while the view is at the end: the bottom, or the inline end when only the horizontal axis overflows), `data-scrolling` (Present while the user scrolls, and for a moment after. Keeping the end in view doesn't count), `data-sticking` (Present while the view follows the end as content grows, with `stickToEnd`).
- `ui-scroll-area-content` (`[data-slot="scroll-area-content"]`): `data-overflow-y` (Present while the content is taller than the viewport), `data-at-start` (Present while the view is at the start: the top, or the inline start when only the horizontal axis overflows. Also when nothing overflows), `data-at-end` (Present while the view is at the end: the bottom, or the inline end when only the horizontal axis overflows).
- `ui-scroll-area-scrollbar` (`[data-slot="scroll-area-scrollbar"]`): `data-orientation` (The axis the scrollbar scrolls), `data-visible` (Present while the scrollbar should show, by `type`. Hidden scrollbars let presses through), `data-scrolling` (Present while its own axis scrolls), `data-hovering` (Present while a mouse or pen is over the scroll area), `data-dragging` (Present while the thumb is dragged), `data-overflow-y` (Present while the content is taller than the viewport).
- `ui-scroll-area-thumb` (`[data-slot="scroll-area-thumb"]`): `data-orientation` (The axis the scrollbar scrolls), `data-dragging` (Present while the thumb is dragged).
- `ui-scroll-area-scroll-to-end` (`[data-slot="scroll-area-scroll-to-end"]`): `data-visible` (Present while the view is away from the end and not heading there. Otherwise the button is inert).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                      | Attribute           | Type                                        | Default      | What it does                                                                                                                                                                                        |
| ---------------------------- | ------------------- | ------------------------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-scroll-area>`           | `type`              | `"scroll" \| "always" \| "auto" \| "hover"` | `"hover"`    | When the scrollbars show: "auto" whenever the content overflows, "always" even when it doesn't, "scroll" while scrolling, and "hover" while scrolling or while the pointer is over the scroll area. |
|                              | `scroll-hide-delay` | `number`                                    | `600`        | How long scrollbars stay after they stop being needed, in ms, with "scroll" and "hover".                                                                                                            |
|                              | `stick-to-end`      | `boolean`                                   | `false`      | Keeps the end in view while the content grows, like a chat or streamed output: it starts at the bottom and stays there.                                                                             |
|                              | `debug`             | `boolean`                                   |              | Logs every change to the console, with its reason and what caused it.                                                                                                                               |
| `<ui-scroll-area-scrollbar>` | `orientation`       | `"horizontal" \| "vertical"`                | `"vertical"` | The axis the scrollbar scrolls.                                                                                                                                                                     |
