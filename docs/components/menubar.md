---
title: Menubar
description: "Move between an application’s menus with one tab stop."
---

# Menubar

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/menubar" // registers the elements
import { Menubar } from "ui-effect-sdk/menubar"
```

Move between an application’s menus with one tab stop.

Use the following composition to build a `ui-menubar`:

```text
ui-menubar
├── ui-menu
│   ├── ui-menu-trigger
│   │   └── button
│   └── ui-menu-content
│       ├── ui-menu-item
│       └── ui-menu-item
└── ui-menu
    ├── ui-menu-trigger
    │   └── button
    └── ui-menu-content
        ├── ui-menu-item
        └── ui-menu-item
```

Each Menu joins its surrounding Menubar automatically. There are no separate menubar trigger or item components. Name the bar with `aria-label` when people need to distinguish it from another one.

## Bindings

| Binding   | Element        | Controlled by the Model |
| --------- | -------------- | ----------------------- |
| `Menubar` | `<ui-menubar>` | –                       |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-menubar` (`[data-slot="menubar"]`): `data-orientation` (Which arrow keys move between menus), `data-disabled` (Present when the whole menubar is disabled), `data-open` (Present while one of its menus is open).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element        | Attribute     | Type                         | Default        | What it does                                                                                      |
| -------------- | ------------- | ---------------------------- | -------------- | ------------------------------------------------------------------------------------------------- |
| `<ui-menubar>` | `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Which arrow keys move between menus: left and right, or up and down.                              |
|                | `loop`        | `boolean`                    | `true`         | Whether arrow keys wrap from the last menu to the first, between triggers and between open menus. |
|                | `disabled`    | `boolean`                    | `false`        | Stops every menu from opening.                                                                    |
|                | `modal`       | `boolean \| "pointer"`       | `"pointer"`    | The `modal` setting of every menu in the menubar that doesn't set its own.                        |
|                | `debug`       | `boolean`                    |                | Logs every change to the console, with its reason and what caused it.                             |
