---
title: Tree
description: "Browse a hierarchy of files, pages, or choices with expandable branches."
---

# Tree

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/tree" // registers the elements
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel
} from "ui-effect-sdk/tree"
```

Browse a hierarchy of files, pages, or choices with expandable branches.

Use the following composition to build a `ui-tree`:

```text
ui-tree
├── ui-tree-item
│   ├── ui-tree-item-label
│   │   └── ui-tree-item-indicator
│   └── ui-tree-group
│       └── ui-tree-item
│           └── ui-tree-item-label
└── ui-tree-item
    └── ui-tree-item-label
```

Give the tree an accessible name and every item a unique `value`. An item with a `ui-tree-group` inside it is a branch. The group holds its children; the label names the item. The indicator and checkbox are optional, and they belong to the item around them, so put them inside its label to make them part of the row.

## Bindings

| Binding             | Element                    | Controlled by the Model                                                                                                                                                                    |
| ------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Tree`              | `<ui-tree>`                | `Tree.value`: `Schema.Union([Schema.String, Schema.Array(Schema.String), Schema.Null])`<br>`Tree.expanded`: `Schema.Array(Schema.String)`<br>`Tree.checked`: `Schema.Array(Schema.String)` |
| `TreeItem`          | `<ui-tree-item>`           | –                                                                                                                                                                                          |
| `TreeItemLabel`     | `<ui-tree-item-label>`     | –                                                                                                                                                                                          |
| `TreeItemIndicator` | `<ui-tree-item-indicator>` | –                                                                                                                                                                                          |
| `TreeItemCheckbox`  | `<ui-tree-item-checkbox>`  | –                                                                                                                                                                                          |
| `TreeGroup`         | `<ui-tree-group>`          | –                                                                                                                                                                                          |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-tree-item` (`[data-slot="tree-item"]`): `data-level` (The item's depth, from 1 at the top level. Also in the `--tree-level` variable), `data-branch` (Present on a branch: an item with children, or with `branch` set), `data-expanded` (Present while a branch is expanded), `data-indeterminate` (Present while only some of a branch is checked, with `checkable`), `data-selected` (Present while the item is selected), `data-current` (Present on the item for the current page, from `current`), `data-checked` (Present while the item's checkbox is checked, with `checkable`), `data-disabled` (Present when the item, or the whole tree, is disabled), `data-unchecked` (Present while the item's checkbox is unchecked, with `checkable`), `data-loading` (Present while `loadChildren` loads the branch's children), `data-failed` (Present after the branch's children failed to load, until it loads again), `data-pending` (Present while the item's `onAction` Promise hasn't settled).
- `ui-tree-item-label` (`[data-slot="tree-label"]`): `data-level` (The item's depth, from 1 at the top level. Also in the `--tree-level` variable), `data-branch` (Present on a branch: an item with children, or with `branch` set), `data-expanded` (Present while a branch is expanded), `data-selected` (Present while the item is selected), `data-current` (Present on the item for the current page, from `current`), `data-disabled` (Present when the item, or the whole tree, is disabled), `data-loading` (Present while `loadChildren` loads the branch's children), `data-failed` (Present after the branch's children failed to load, until it loads again), `data-pending` (Present while the item's `onAction` Promise hasn't settled).
- `ui-tree-item-indicator` (`[data-slot="tree-indicator"]`): `data-level` (The item's depth, from 1 at the top level. Also in the `--tree-level` variable), `data-branch` (Present on a branch: an item with children, or with `branch` set), `data-expanded` (Present while a branch is expanded), `data-loading` (Present while `loadChildren` loads the branch's children), `data-failed` (Present after the branch's children failed to load, until it loads again), `data-pending` (Present while the item's `onAction` Promise hasn't settled).
- `ui-tree-item-checkbox` (`[data-slot="tree-checkbox"]`): `data-indeterminate` (Present while only some of a branch is checked, with `checkable`), `data-checked` (Present while the item's checkbox is checked, with `checkable`), `data-unchecked` (Present while the item's checkbox is unchecked, with `checkable`).
- `ui-tree-group` (`[data-slot="tree-group"]`): `data-open` (Present while the group's branch is expanded), `data-closed` (Present while the group's branch is collapsed, including while it animates out).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element           | Attribute                 | Type                                             | Default     | What it does                                                                                                                                                                                                     |
| ----------------- | ------------------------- | ------------------------------------------------ | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-tree>`       | `mode`                    | `"multiple" \| "none" \| "single"`               | `"single"`  | How many items can be selected.                                                                                                                                                                                  |
|                   | `activation`              | `"automatic" \| "manual"`                        | `"manual"`  | Whether moving focus with the keyboard selects, with one item selectable: `"automatic"` selects the focused item, `"manual"` waits for Enter, Space or a press.                                                  |
|                   | `expand-on-press`         | `boolean`                                        | `true`      | Whether pressing a branch's row expands or collapses it.                                                                                                                                                         |
|                   | `checkable`               | `boolean`                                        | `false`     | Gives every item a tri-state checkbox, kept apart from the selection.                                                                                                                                            |
|                   | `check-strategy`          | `"branch" \| "leaf" \| "trunk" \| "independent"` | `"leaf"`    | Which items the checked value lists: `"leaf"` the checked leaves, `"trunk"` the outermost fully checked items, `"branch"` every fully checked item, and `"independent"` each item on its own, with no cascading. |
|                   | `pending-announcement`    | `string`                                         | `"Loading"` | What screen readers hear once an item's action has been pending for a second, so a slow action doesn't pass in silence.                                                                                          |
|                   | `current`                 | `string`                                         |             | The value of the item for the current page.                                                                                                                                                                      |
|                   | `disabled`                | `boolean`                                        | `false`     | Disables every item.                                                                                                                                                                                             |
|                   | `focusable-when-disabled` | `boolean`                                        | `true`      | Whether disabled items take focus, so a screen reader still finds them.                                                                                                                                          |
|                   | `keep-mounted`            | `boolean`                                        | `false`     | Whether collapsed branches keep their groups in the page, hidden.                                                                                                                                                |
|                   | `hidden-until-found`      | `boolean`                                        | `false`     | Keeps collapsed groups in the page as `hidden="until-found"`, so the browser's find in page can match their text and expand them.                                                                                |
|                   | `debug`                   | `boolean`                                        |             | Logs every change to the console, with its reason and what caused it.                                                                                                                                            |
| `<ui-tree-item>`  | `value`                   | `string`                                         |             | Identifies the item, unique in the tree.                                                                                                                                                                         |
|                   | `branch`                  | `boolean`                                        |             | Whether it's a branch.                                                                                                                                                                                           |
|                   | `disabled`                | `boolean`                                        |             | Stops it from being selected, checked, expanded or run.                                                                                                                                                          |
|                   | `label`                   | `string`                                         |             | The text typeahead matches, when its label isn't plain text.                                                                                                                                                     |
| `<ui-tree-group>` | `keep-mounted`            | `boolean`                                        |             | Whether the group stays in the page, hidden, while collapsed.                                                                                                                                                    |
|                   | `hidden-until-found`      | `boolean`                                        |             | Whether the group stays findable with `hidden="until-found"` while collapsed.                                                                                                                                    |

## Example

In the ui-effect-sdk repository: `example/src/Workspace.ts`.
