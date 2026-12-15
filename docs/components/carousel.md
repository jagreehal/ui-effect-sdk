---
title: Carousel
description: "Page through slides with native scrolling, keyboard controls, and optional rotation."
---

# Carousel

<!-- Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/carousel" // registers the elements
import {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  CarouselViewport
} from "ui-effect-sdk/carousel"
```

Page through slides with native scrolling, keyboard controls, and optional rotation.

Use the following composition to build a `ui-carousel`:

```text
ui-carousel
├── ui-carousel-viewport
│   └── ui-carousel-content
│       ├── ui-carousel-item
│       └── ui-carousel-item
├── ui-carousel-previous
│   └── button
└── ui-carousel-next
    └── button
```

Put the slides inside a viewport, then add the controls you need.

The viewport is the scrolling window, and the content is the row of slides inside it, a flex row (a column when vertical). Name the carousel with `aria-label`, like "Featured products". Previous, Next, the indicators and the play toggle wrap your own `<button>`: give it text, or an `aria-label` when it holds an icon. Screen readers call it a "carousel" and each item a "slide". In another language, set `aria-roledescription` on `ui-carousel` and each `ui-carousel-item`, and leave it off while the carousel is disabled, since it has no role then.

## Bindings

| Binding                  | Element                         | Controlled by the Model                                                  |
| ------------------------ | ------------------------------- | ------------------------------------------------------------------------ |
| `Carousel`               | `<ui-carousel>`                 | `Carousel.page`: `Schema.Finite`<br>`Carousel.playing`: `Schema.Boolean` |
| `CarouselViewport`       | `<ui-carousel-viewport>`        | –                                                                        |
| `CarouselContent`        | `<ui-carousel-content>`         | –                                                                        |
| `CarouselItem`           | `<ui-carousel-item>`            | –                                                                        |
| `CarouselPrevious`       | `<ui-carousel-previous>`        | –                                                                        |
| `CarouselNext`           | `<ui-carousel-next>`            | –                                                                        |
| `CarouselPlayToggle`     | `<ui-carousel-play-toggle>`     | –                                                                        |
| `CarouselIndicatorGroup` | `<ui-carousel-indicator-group>` | –                                                                        |
| `CarouselIndicator`      | `<ui-carousel-indicator>`       | –                                                                        |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-carousel` (`[data-slot="carousel"]`): `data-orientation` (Which way the slides scroll, and which arrow keys page), `data-playing` (Present while it rotates on its own), `data-paused` (Present while rotation is paused for now: hovered, the tab hidden, scrolled out of view or held. Pause a progress animation with it).
- `ui-carousel-viewport` (`[data-slot="carousel-viewport"]`): `data-orientation` (Which way the slides scroll, and which arrow keys page), `data-dragging` (Present while a mouse or pen drags the slides).
- `ui-carousel-content` (`[data-slot="carousel-content"]`): `data-orientation` (Which way the slides scroll, and which arrow keys page).
- `ui-carousel-item` (`[data-slot="carousel-item"]`): `data-orientation` (Which way the slides scroll, and which arrow keys page), `data-active` (Present on the slides of the current page), `data-in-view` (Present on slides at least half in view. Slides without it are inert and hidden from screen readers).
- `ui-carousel-previous > button` (`[data-slot="carousel-previous"]`): `data-disabled` (Present on Previous or Next when there's no page that way, beside `aria-disabled`. It stays focusable and does nothing).
- `ui-carousel-play-toggle` (`[data-slot="carousel-play-toggle"]`): `data-playing` (Present while it rotates on its own), `data-paused` (Present while rotation is paused for now: hovered, the tab hidden, scrolled out of view or held. Pause a progress animation with it).
- `ui-carousel-indicator` (`[data-slot="carousel-indicator"]`): `data-selected` (Present on the current page's indicator, beside `aria-selected`).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                   | Attribute         | Type                           | Default        | What it does                                                                                                                                                |
| ------------------------- | ----------------- | ------------------------------ | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-carousel>`           | `interval`        | `number`                       | `5000`         | How long each page shows while rotating, in ms.                                                                                                             |
|                           | `orientation`     | `"horizontal" \| "vertical"`   | `"horizontal"` | Which way the slides scroll, and which arrow keys page.                                                                                                     |
|                           | `align`           | `"center" \| "start" \| "end"` | `"start"`      | Where a page lines up in the viewport.                                                                                                                      |
|                           | `slides-per-page` | `number \| "auto"`             | `1`            | How many slides one page holds: Next moves this many, and each indicator stands for this many.                                                              |
|                           | `loop`            | `boolean`                      | `false`        | Whether the slides go round: Next on the last page goes to the first, which comes in after the last, and a swipe back from the first page reaches the last. |
|                           | `skip-snaps`      | `boolean`                      | `false`        | Whether a fast swipe can pass over pages.                                                                                                                   |
|                           | `drag-free`       | `boolean`                      | `false`        | Whether swipes and drags coast to wherever they stop instead of a page.                                                                                     |
|                           | `drag`            | `boolean`                      | `true`         | Whether swiping, dragging and scrolling move the slides.                                                                                                    |
|                           | `disabled`        | `boolean`                      | `false`        | Whether it stops being a carousel for now, like at a breakpoint where the slides lay out as a grid.                                                         |
|                           | `debug`           | `boolean`                      |                | Logs every change to the console, with its reason and what caused it.                                                                                       |
| `<ui-carousel-indicator>` | `page`            | `number`                       |                | The page it shows and selects, from 1.                                                                                                                      |

## Example

In the ui-effect-sdk repository: `example/src/Schedule.ts`.
