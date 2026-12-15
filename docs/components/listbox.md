---
title: Listbox
description: "Choose one or several options from an always-visible list."
---

# Listbox

<!-- Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/listbox" // registers the elements
import {
  Listbox,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxItemIcon,
  ListboxItemIndicator,
  ListboxSeparator
} from "ui-effect-sdk/listbox"
```

Choose one or several options from an always-visible list.

Use the following composition to build a `ui-listbox`:

```text
ui-listbox
├── ui-listbox-item
│   └── ui-listbox-item-indicator
└── ui-listbox-item
    └── ui-listbox-item-indicator
```

Give the list an accessible name and each option a unique value. `ui-listbox-item-indicator` shows its content when that option is selected.

You can also name the list with a Field label or `aria-labelledby`. Keep buttons, search fields, and empty messages outside the list: its contents should be options, groups, and separators.

## Bindings

| Binding                | Element                       | Controlled by the Model    |
| ---------------------- | ----------------------------- | -------------------------- |
| `Listbox`              | `<ui-listbox>`                | `Listbox.value(schema, …)` |
| `ListboxItem`          | `<ui-listbox-item>`           | –                          |
| `ListboxItemIndicator` | `<ui-listbox-item-indicator>` | –                          |
| `ListboxItemIcon`      | `<ui-listbox-item-icon>`      | –                          |
| `ListboxGroup`         | `<ui-listbox-group>`          | –                          |
| `ListboxGroupLabel`    | `<ui-listbox-group-label>`    | –                          |
| `ListboxSeparator`     | `<ui-listbox-separator>`      | –                          |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-listbox` (`[data-slot="listbox"]`): `data-orientation` (Which arrow keys move between items), `data-disabled` (Present when the listbox is disabled, by its own prop, a Field or a `<fieldset>`), `data-readonly` (Present when the listbox is read-only), `data-required` (Present when the listbox is required), `data-modality` (Whether the keyboard or a pointer is in use, for focus styles), `data-has-icons` (Present while any item inside holds an icon part, so items without one can line up).
- `ui-listbox-item` (`[data-slot="listbox-item"]`): `data-selected` (Present on selected items, and on the check inside them), `data-disabled` (Present when the item can't be chosen. It can still be focused), `data-highlighted` (Present on the item that has focus), `data-has-icon` (Present on an item while it holds an icon part).
- `ui-listbox-item-indicator` (`[data-slot="listbox-item-indicator"]`): `data-selected` (Present on selected items, and on the check inside them).
- `ui-listbox-item-icon` (`[data-slot="listbox-item-icon"]`): `data-mirror` (Present on an icon that flips in right-to-left text, with `mirror`).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                       | Attribute       | Type                         | Default                                     | What it does                                                                                                                                   |
| ----------------------------- | --------------- | ---------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-listbox>`                | `multiple`      | `boolean`                    | `false`                                     | Whether several items can be selected.                                                                                                         |
|                               | `activation`    | `"automatic" \| "manual"`    | ``"automatic", or "manual" with ``multiple` | Whether the selection follows focus.                                                                                                           |
|                               | `deselectable`  | `boolean`                    | `false`                                     | Whether pressing the selected item of a single listbox unselects it, so nothing is selected.                                                   |
|                               | `orientation`   | `"horizontal" \| "vertical"` | `"vertical"`                                | Which arrow keys move between items.                                                                                                           |
|                               | `loop`          | `boolean`                    | `true`                                      | Whether arrow keys wrap from the last item to the first.                                                                                       |
|                               | `virtual-focus` | `boolean`                    | `false`                                     | Keeps focus on the list itself, which points at the highlighted option with `aria-activedescendant`, instead of moving focus onto the options. |
|                               | `keep-in-view`  | `boolean`                    | `true`                                      | Whether the list scrolls the option keys move to into view, and the selected option when it first shows.                                       |
|                               | `disabled`      | `boolean`                    |                                             | Disables the listbox like a native control: its items can't be focused or chosen, and the value isn't submitted.                               |
|                               | `read-only`     | `boolean`                    |                                             | Keeps the listbox focusable and its value submitted, but stops changes.                                                                        |
|                               | `required`      | `boolean`                    |                                             | Blocks form submission until a value is selected, with the browser's own message.                                                              |
|                               | `name`          | `string`                     |                                             | The name the value submits under.                                                                                                              |
|                               | `form`          | `string`                     |                                             | The id of a form to belong to, when the listbox isn't inside that form.                                                                        |
|                               | `debug`         | `boolean`                    |                                             | Logs every change to the console, with its reason and what caused it.                                                                          |
| `<ui-listbox-item>`           | `value`         | `string`                     |                                             | What the value becomes when the item is chosen.                                                                                                |
|                               | `label`         | `string`                     |                                             | The text typing finds, when the content isn't plain text.                                                                                      |
|                               | `disabled`      | `boolean`                    |                                             | Keeps the item from being chosen.                                                                                                              |
|                               | `index`         | `number`                     |                                             | The item's position among all items, for virtualized lists that render only some.                                                              |
| `<ui-listbox-item-indicator>` | `keep-mounted`  | `boolean`                    | `false`                                     | Whether the indicator stays in the page while its item isn't selected, so it can be styled or animated in both states.                         |
| `<ui-listbox-item-icon>`      | `mirror`        | `boolean`                    | `false`                                     | Flips the icon horizontally in right-to-left text, for icons that point a way, like arrows and chevrons.                                       |
