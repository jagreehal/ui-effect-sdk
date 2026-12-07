---
title: Pagination
description: "Navigate pages with buttons, links, or your router."
---

# Pagination

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/pagination" // registers the elements
import {
  Pagination,
  PaginationEllipsis,
  PaginationFirst,
  PaginationItem,
  PaginationLast,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious
} from "ui-effect-sdk/pagination"
```

Navigate pages with buttons, links, or your router.

Use the following composition to build a `ui-pagination`:

```text
ui-pagination
└── ui-pagination-list
    ├── ui-pagination-item
    │   └── ui-pagination-previous
    │       └── button
    ├── template
    │   └── ui-pagination-item
    │       └── ui-pagination-link
    │           └── button
    ├── template
    │   └── ui-pagination-item
    │       └── ui-pagination-ellipsis
    └── ui-pagination-item
        └── ui-pagination-next
            └── button
```

Name the navigation with `aria-label`, then put the page links and steps in a list.

A list with a `<template>` renders the range from it: one copy for each page, with the page number in an empty button, and the `<template data-ellipsis>` for each gap. Without the ellipsis template, gaps get a plain `<ui-pagination-ellipsis>`. Links and steps wrap your own `<button>`, or an `<a>` with [`getHref`](#links), so style those. Links you write yourself, like a server's, take a `page` attribute.

The template keeps page entries keyed as the range moves. The current page's wrapped button gets `aria-current="page"` and `data-current`; an ellipsis shows “…” and is hidden from screen readers.

Give each step text or an `aria-label` on its wrapped button. At an end, the button gets `aria-disabled="true"` and `data-disabled` and stops changing the page. As a button, it stays in the tab order. Add `disabled` to `<ui-pagination>` to do the same for every page and step, like while results load. A controller still changes the page.

**In Effect UI:** the children of `h.el("template")` land on the template element, not in its `content`, so ui-sdk never copies them. Render the copies yourself where the element reuses the ones it finds (a Rating's stars: one `RatingItem` per star, each with a `.key`), or leave the template out where the element has a default (a Calendar's `CalendarGrid`).

## Bindings

| Binding              | Element                    | Controlled by the Model            |
| -------------------- | -------------------------- | ---------------------------------- |
| `Pagination`         | `<ui-pagination>`          | `Pagination.page`: `Schema.Finite` |
| `PaginationList`     | `<ui-pagination-list>`     | –                                  |
| `PaginationItem`     | `<ui-pagination-item>`     | –                                  |
| `PaginationLink`     | `<ui-pagination-link>`     | –                                  |
| `PaginationPrevious` | `<ui-pagination-previous>` | –                                  |
| `PaginationNext`     | `<ui-pagination-next>`     | –                                  |
| `PaginationFirst`    | `<ui-pagination-first>`    | –                                  |
| `PaginationLast`     | `<ui-pagination-last>`     | –                                  |
| `PaginationEllipsis` | `<ui-pagination-ellipsis>` | –                                  |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-pagination-link > a` or `ui-pagination-link > button` (`[data-slot="pagination-link"]`): `data-current` (Present on the current page's link, beside `aria-current="page"`).
- `ui-pagination-previous > a` or `ui-pagination-previous > button` (`[data-slot="pagination-previous"]`): `data-disabled` (Present on a step at the end it goes to, beside `aria-disabled`. It stays focusable and does nothing).
- `ui-pagination-next > a` or `ui-pagination-next > button` (`[data-slot="pagination-next"]`): `data-disabled` (Present on a step at the end it goes to, beside `aria-disabled`. It stays focusable and does nothing).
- `ui-pagination-first` (`[data-slot="pagination-first"]`): `data-disabled` (Present on a step at the end it goes to, beside `aria-disabled`. It stays focusable and does nothing).
- `ui-pagination-last` (`[data-slot="pagination-last"]`): `data-disabled` (Present on a step at the end it goes to, beside `aria-disabled`. It stays focusable and does nothing).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                | Attribute    | Type      | Default | What it does                                                          |
| ---------------------- | ------------ | --------- | ------- | --------------------------------------------------------------------- |
| `<ui-pagination>`      | `page-count` | `number`  |         | How many pages there are.                                             |
|                        | `total`      | `number`  |         | How many items there are, for `pageCount` from `pageSize`.            |
|                        | `page-size`  | `number`  | `10`    | How many items fit on a page, with `total`.                           |
|                        | `siblings`   | `number`  | `1`     | How many pages show on each side of the current one.                  |
|                        | `boundaries` | `number`  | `1`     | How many pages always show at each end.                               |
|                        | `disabled`   | `boolean` | `false` | Whether every page and step does nothing, like a step at its end.     |
|                        | `debug`      | `boolean` |         | Logs every change to the console, with its reason and what caused it. |
| `<ui-pagination-link>` | `page`       | `number`  |         | The page the link goes to, from 1.                                    |
