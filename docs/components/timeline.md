---
title: Timeline
description: "Show dated events in order, like an activity feed, a changelog or an order's progress, with arrow keys between them."
---

# Timeline

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/timeline" // registers the elements
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle
} from "ui-effect-sdk/timeline"
```

Show dated events in order, like an activity feed, a changelog or an order's progress, with arrow keys between them.

Use the following composition to build a `ui-timeline`:

```text
ui-timeline
├── ui-timeline-item
│   ├── ui-timeline-marker
│   ├── ui-timeline-connector
│   ├── ui-timeline-title
│   ├── ui-timeline-time
│   │   └── time
│   └── ui-timeline-description
└── ui-timeline-item
```

Every part inside an item is optional. `ui-timeline-marker` is the dot or icon on the line, and `ui-timeline-connector` the line to the next event. Both are hidden from screen readers, so they're only for looks.

## Bindings

| Binding               | Element                     | Controlled by the Model |
| --------------------- | --------------------------- | ----------------------- |
| `Timeline`            | `<ui-timeline>`             | –                       |
| `TimelineItem`        | `<ui-timeline-item>`        | –                       |
| `TimelineMarker`      | `<ui-timeline-marker>`      | –                       |
| `TimelineConnector`   | `<ui-timeline-connector>`   | –                       |
| `TimelineTime`        | `<ui-timeline-time>`        | –                       |
| `TimelineTitle`       | `<ui-timeline-title>`       | –                       |
| `TimelineDescription` | `<ui-timeline-description>` | –                       |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-timeline` (`[data-slot="timeline"]`): `data-orientation` (Which way the events run), `data-busy` (Present while a feed is loading or changing events, with `busy`).
- `ui-timeline-item` (`[data-slot="timeline-item"]`): `data-complete` (Present when the event's status is `complete`), `data-orientation` (Which way the events run), `data-current` (Present when the event's status is `current`), `data-upcoming` (Present when the event's status is `upcoming`), `data-first` (Present on the first event. Written once it's in the page), `data-last` (Present on the last event. Written once it's in the page).
- `ui-timeline-marker` (`[data-slot="timeline-marker"]`): `data-complete` (Present when the event's status is `complete`), `data-orientation` (Which way the events run), `data-current` (Present when the event's status is `current`), `data-upcoming` (Present when the event's status is `upcoming`).
- `ui-timeline-connector` (`[data-slot="timeline-connector"]`): `data-complete` (Present when the event's status is `complete`), `data-orientation` (Which way the events run), `data-current` (Present when the event's status is `current`), `data-upcoming` (Present when the event's status is `upcoming`).
- `ui-timeline-time > time` (`[data-slot="timeline-time"]`): `data-complete` (Present when the event's status is `complete`), `data-orientation` (Which way the events run), `data-current` (Present when the event's status is `current`), `data-upcoming` (Present when the event's status is `upcoming`).
- `ui-timeline-title` (`[data-slot="timeline-title"]`): `data-complete` (Present when the event's status is `complete`), `data-orientation` (Which way the events run), `data-current` (Present when the event's status is `current`), `data-upcoming` (Present when the event's status is `upcoming`).
- `ui-timeline-description` (`[data-slot="timeline-description"]`): `data-complete` (Present when the event's status is `complete`), `data-orientation` (Which way the events run), `data-current` (Present when the event's status is `current`), `data-upcoming` (Present when the event's status is `upcoming`).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element              | Attribute     | Type                                    | Default      | What it does                                                                                                 |
| -------------------- | ------------- | --------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------ |
| `<ui-timeline>`      | `orientation` | `"horizontal" \| "vertical"`            | `"vertical"` | Which arrow keys move between events: up and down, or left and right.                                        |
|                      | `loop`        | `boolean`                               | `true`       | Whether arrow keys wrap from the last event to the first.                                                    |
|                      | `feed`        | `boolean`                               | `false`      | Whether the events are a feed that loads more as people scroll, rather than a list.                          |
|                      | `busy`        | `boolean`                               | `false`      | Whether a feed is loading or changing events, which sets `aria-busy` so screen readers wait until it's done. |
|                      | `debug`       | `boolean`                               |              | Logs every change to the console, with its reason and what caused it.                                        |
| `<ui-timeline-item>` | `value`       | `string`                                |              | Names the event for the controller's `focus()`.                                                              |
|                      | `status`      | `"complete" \| "current" \| "upcoming"` |              | Where the event stands in a process.                                                                         |
