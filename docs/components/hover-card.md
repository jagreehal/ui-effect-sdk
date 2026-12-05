---
title: Hover Card
description: "Preview a link on hover or keyboard focus while keeping its normal navigation."
---

# Hover Card

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/hover-card" // registers the elements
import {
  HoverCard,
  HoverCardArrow,
  HoverCardContent,
  HoverCardTrigger
} from "ui-effect-sdk/hover-card"
```

Preview a link on hover or keyboard focus while keeping its normal navigation.

Use the following composition to build a `ui-hover-card`:

```text
ui-hover-card
├── ui-hover-card-trigger
│   └── a
└── ui-hover-card-content
    └── ui-hover-card-arrow
```

The trigger wraps your own link (an `<a>`, so give it an `href`), and pressing it follows the link. The content is the preview, and the arrow is optional.

The card only adds a preview for people who pause on the link: everything in it should be reachable from the page the link goes to, since touch and screen reader users may never open it. For a tip on a button, use a Tooltip. For content that opens with a press, use a Popover.

## Bindings

| Binding            | Element                   | Controlled by the Model            |
| ------------------ | ------------------------- | ---------------------------------- |
| `HoverCard`        | `<ui-hover-card>`         | `HoverCard.open`: `Schema.Boolean` |
| `HoverCardTrigger` | `<ui-hover-card-trigger>` | –                                  |
| `HoverCardContent` | `<ui-hover-card-content>` | –                                  |
| `HoverCardArrow`   | `<ui-hover-card-arrow>`   | –                                  |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-hover-card-trigger > a` (`[data-slot="hover-card-trigger"]`): `data-closed` (Present while the card is closed, including while it animates out), `data-open` (Present while the card is open. On a trigger, while it's open from that trigger).
- `ui-hover-card-content` (`[data-slot="hover-card-content"]`): `data-closed` (Present while the card is closed, including while it animates out), `data-open` (Present while the card is open. On a trigger, while it's open from that trigger), `data-starting-style` (Present for the first frame. Style the state you animate from), `data-ending-style` (Present while the card animates out. Style the state you animate to), `data-side` (Where the card ended up, after flipping away from edges. Set on the arrow too), `data-align` (How the card lines up with its trigger).
- `ui-hover-card-arrow` (`[data-slot="hover-card-arrow"]`): `data-closed` (Present while the card is closed, including while it animates out), `data-open` (Present while the card is open. On a trigger, while it's open from that trigger), `data-side` (Where the card ended up, after flipping away from edges. Set on the arrow too), `data-align` (How the card lines up with its trigger), `data-arrow-clamped` (Present on the arrow when it stops short of the middle of the trigger, held back by `arrowPadding`).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                   | Attribute           | Type                                                                                           | Default    | What it does                                                                                                                                              |
| ------------------------- | ------------------- | ---------------------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-hover-card>`         | `container`         | `string`                                                                                       |            | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                              |
|                           | `delay`             | `number`                                                                                       | `600`      | Milliseconds the pointer rests on the trigger, or keyboard focus stays on it, before the card opens.                                                      |
|                           | `close-delay`       | `number`                                                                                       | `300`      | Milliseconds before the card closes once the pointer leaves the trigger and the card.                                                                     |
|                           | `disabled`          | `boolean`                                                                                      | `false`    | Stops the card from opening.                                                                                                                              |
|                           | `debug`             | `boolean`                                                                                      |            | Logs every change to the console, with its reason and what caused it.                                                                                     |
| `<ui-hover-card-content>` | `side`              | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | `"bottom"` | Which side of the anchor the popup opens on.                                                                                                              |
|                           | `align`             | `"center" \| "start" \| "end"`                                                                 | `"center"` | How the popup lines up with the anchor along that side.                                                                                                   |
|                           | `side-offset`       | `number`                                                                                       | `4`        | Gap between the anchor and the popup, in pixels.                                                                                                          |
|                           | `align-offset`      | `number`                                                                                       | `0`        | Shift along the anchor, in pixels.                                                                                                                        |
|                           | `collision-padding` | `number`                                                                                       | `8`        | Space to keep from the viewport edges, in pixels.                                                                                                         |
|                           | `container`         | `string`                                                                                       |            | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                              |
|                           | `arrow-padding`     | `number`                                                                                       | `6`        | Space to keep between the arrow and the popup's corners, in pixels.                                                                                       |
|                           | `anchor`            | `string`                                                                                       |            | Positions the popup against this instead of its trigger: an element, a CSS selector, a point like `{ x, y }`, or anything with `getBoundingClientRect()`. |
|                           | `keep-mounted`      | `boolean`                                                                                      | `false`    | Whether the card stays in the page, hidden, while closed.                                                                                                 |
