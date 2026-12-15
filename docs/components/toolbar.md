---
title: Toolbar
description: "Give buttons, toggles, menus and fields one tab stop with arrow-key navigation."
---

# Toolbar

<!-- Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/toolbar" // registers the elements
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator
} from "ui-effect-sdk/toolbar"
```

Give buttons, toggles, menus and fields one tab stop with arrow-key navigation.

Use the following composition to build a `ui-toolbar`:

```text
ui-toolbar
├── ui-toolbar-button
│   └── button
├── ui-toolbar-separator
├── ui-toolbar-group
│   ├── ui-toolbar-button
│   │   └── button
│   └── ui-toolbar-button
│       └── button
├── ui-toolbar-link
│   └── a
└── ui-toolbar-input
    └── input
```

Put buttons, links and fields straight inside the toolbar, each in its part: a native `button` in `ui-toolbar-button`, a link in `ui-toolbar-link` and an `input` in `ui-toolbar-input`. `ui-toolbar-group` names a set of related items, and `ui-toolbar-separator` draws a line between sets. Toggles, toggle groups and segmented controls join the toolbar on their own, and menu and select triggers join through `ui-toolbar-button`.

## Bindings

| Binding            | Element                  | Controlled by the Model |
| ------------------ | ------------------------ | ----------------------- |
| `Toolbar`          | `<ui-toolbar>`           | –                       |
| `ToolbarButton`    | `<ui-toolbar-button>`    | –                       |
| `ToolbarInput`     | `<ui-toolbar-input>`     | –                       |
| `ToolbarLink`      | `<ui-toolbar-link>`      | –                       |
| `ToolbarGroup`     | `<ui-toolbar-group>`     | –                       |
| `ToolbarSeparator` | `<ui-toolbar-separator>` | –                       |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-toolbar` (`[data-slot="toolbar"]`): `data-orientation` (The toolbar's orientation. On a separator, which way the line runs: across the toolbar), `data-disabled` (Present when disabled, by the item itself, its group or the toolbar).
- `ui-toolbar-button > button` (`[data-slot="toolbar-button"]`): `data-disabled` (Present when disabled, by the item itself, its group or the toolbar), `data-orientation` (The toolbar's orientation. On a separator, which way the line runs: across the toolbar).
- `ui-toolbar-input > input` (`[data-slot="toolbar-input"]`): `data-disabled` (Present when disabled, by the item itself, its group or the toolbar), `data-orientation` (The toolbar's orientation. On a separator, which way the line runs: across the toolbar).
- `ui-toolbar-link` (`[data-slot="toolbar-link"]`): `data-disabled` (Present when disabled, by the item itself, its group or the toolbar), `data-orientation` (The toolbar's orientation. On a separator, which way the line runs: across the toolbar).
- `ui-toolbar-group` (`[data-slot="toolbar-group"]`): `data-disabled` (Present when disabled, by the item itself, its group or the toolbar), `data-orientation` (The toolbar's orientation. On a separator, which way the line runs: across the toolbar).
- `ui-toolbar-separator` (`[data-slot="toolbar-separator"]`): `data-orientation` (The toolbar's orientation. On a separator, which way the line runs: across the toolbar).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element               | Attribute                 | Type                         | Default        | What it does                                                          |
| --------------------- | ------------------------- | ---------------------------- | -------------- | --------------------------------------------------------------------- |
| `<ui-toolbar>`        | `orientation`             | `"horizontal" \| "vertical"` | `"horizontal"` | Which arrow keys move between items: left and right, or up and down.  |
|                       | `loop`                    | `boolean`                    | `true`         | Whether arrow keys wrap from the last item to the first.              |
|                       | `disabled`                | `boolean`                    | `false`        | Stops every item from being used.                                     |
|                       | `debug`                   | `boolean`                    |                | Logs every change to the console, with its reason and what caused it. |
| `<ui-toolbar-button>` | `disabled`                | `boolean`                    | `false`        | Stops the item from being used.                                       |
|                       | `focusable-when-disabled` | `boolean`                    | `true`         | Whether a disabled item stays reachable with arrow keys.              |
| `<ui-toolbar-input>`  | `disabled`                | `boolean`                    | `false`        | Stops the item from being used.                                       |
|                       | `focusable-when-disabled` | `boolean`                    | `true`         | Whether a disabled item stays reachable with arrow keys.              |
| `<ui-toolbar-group>`  | `disabled`                | `boolean`                    | `false`        | Disables every item in the group.                                     |
