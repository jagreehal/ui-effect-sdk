---
title: Rating
description: "Pick a score from a row of stars, whole or half, with a preview as the pointer moves over them."
---

# Rating

<!-- Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/rating" // registers the elements
import { Rating, RatingItem, RatingRadio } from "ui-effect-sdk/rating"
```

Pick a score from a row of stars, whole or half, with a preview as the pointer moves over them.

Use the following composition to build a `ui-rating`:

```text
ui-rating
└── template
    └── ui-rating-item
```

`ui-rating` renders a `ui-rating-item` per star, copied from the one in its `<template>`, and the radios inside each. Without a template, the items are empty.

**In Effect UI:** the children of `h.el("template")` land on the template element, not in its `content`, so ui-sdk never copies them. Render the copies yourself where the element reuses the ones it finds (a Rating's stars: one `RatingItem` per star, each with a `.key`), or leave the template out where the element has a default (a Calendar's `CalendarGrid`).

## Bindings

| Binding       | Element             | Controlled by the Model                        |
| ------------- | ------------------- | ---------------------------------------------- |
| `Rating`      | `<ui-rating>`       | `Rating.value`: `Schema.NullOr(Schema.Finite)` |
| `RatingItem`  | `<ui-rating-item>`  | –                                              |
| `RatingRadio` | `<ui-rating-radio>` | –                                              |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-rating-item`: `data-filled` (Present on stars the shown score covers whole), `data-partial` (Present on the star the shown score covers part of, like the last of 2.5), `data-checked` (Present on the star the score ends in), `data-disabled` (Present when the rating is disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when the rating only shows its score), `data-highlighted` (Present on the stars up to the score a pointer previews).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element             | Attribute          | Type      | Default | What it does                                                                                         |
| ------------------- | ------------------ | --------- | ------- | ---------------------------------------------------------------------------------------------------- |
| `<ui-rating>`       | `max`              | `number`  | `5`     | How many stars there are.                                                                            |
|                     | `step`             | `number`  | `1`     | The smallest change, as a fraction of a star: `0.5` makes half stars, each half its own radio.       |
|                     | `deselectable`     | `boolean` |         | Lets a press on the checked star clear the score.                                                    |
|                     | `disabled`         | `boolean` |         | Disables every star: they can't be focused or changed, and the score isn't submitted.                |
|                     | `read-only`        | `boolean` |         | Shows the score as an image, named by `getValueLabel`, that can't be changed.                        |
|                     | `required`         | `boolean` |         | Blocks form submission until there's a score, with the browser's own message.                        |
|                     | `name`             | `string`  |         | The name the score submits under.                                                                    |
|                     | `form`             | `string`  |         | The id of a form to belong to, when the rating isn't inside that form.                               |
|                     | `loop`             | `boolean` | `false` | Whether arrow keys wrap from the last star to the first.                                             |
|                     | `preview-on-hover` | `boolean` | `true`  | Whether a pointer over the stars previews the score it would pick.                                   |
|                     | `debug`            | `boolean` |         | Logs every change to the console, with its reason and what caused it.                                |
| `<ui-rating-item>`  | `index`            | `number`  |         | Which star this is, from 1.                                                                          |
| `<ui-rating-radio>` | `value`            | `string`  |         | What the group's value becomes when this item is checked.                                            |
|                     | `disabled`         | `boolean` |         | Skips the item, like a disabled native radio: arrow keys pass it and it can't be focused or checked. |
