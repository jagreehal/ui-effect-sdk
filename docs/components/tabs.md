---
title: Tabs
description: "Switch between related panels with one tab selected at a time."
---

# Tabs

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/tabs" // registers the elements
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
  TabsTabIcon
} from "ui-effect-sdk/tabs"
```

Switch between related panels with one tab selected at a time.

Use the following composition to build a `ui-tabs`:

```text
ui-tabs
├── ui-tabs-list
│   ├── ui-tabs-tab
│   │   └── button
│   └── ui-tabs-tab
│       └── button
├── ui-tabs-panel
└── ui-tabs-panel
```

Give each tab and its panel the same unique `value`. Give the list an accessible name. Put a native button inside each `ui-tabs-tab`. Set `default-value` to choose the initial tab; otherwise, the first enabled tab is selected.

## Bindings

| Binding         | Element               | Controlled by the Model                      |
| --------------- | --------------------- | -------------------------------------------- |
| `Tabs`          | `<ui-tabs>`           | `Tabs.value`: `Schema.NullOr(Schema.String)` |
| `TabsList`      | `<ui-tabs-list>`      | –                                            |
| `TabsTab`       | `<ui-tabs-tab>`       | –                                            |
| `TabsTabIcon`   | `<ui-tabs-tab-icon>`  | –                                            |
| `TabsIndicator` | `<ui-tabs-indicator>` | –                                            |
| `TabsPanel`     | `<ui-tabs-panel>`     | –                                            |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-tabs` (`[data-slot="tabs"]`): `data-orientation` (Which arrow keys move between tabs), `data-activation-direction` (Which way the last selection moved on screen. Use it to slide panels in from the right side).
- `ui-tabs-list` (`[data-slot="tabs-list"]`): `data-orientation` (Which arrow keys move between tabs), `data-activation-direction` (Which way the last selection moved on screen. Use it to slide panels in from the right side), `data-has-icons` (Present while any tab inside holds an icon part, so items without one can line up).
- `ui-tabs-tab > button` (`[data-slot="tabs-tab"]`): `data-selected` (Present on the selected tab and its panel), `data-orientation` (Which arrow keys move between tabs), `data-activation-direction` (Which way the last selection moved on screen. Use it to slide panels in from the right side), `data-disabled` (Present when the tab can't be selected), `data-has-icon` (Present on a tab while it holds an icon part).
- `ui-tabs-tab-icon` (`[data-slot="tabs-tab-icon"]`): `data-mirror` (Present on an icon that flips in right-to-left text, with `mirror`).
- `ui-tabs-indicator` (`[data-slot="tabs-indicator"]`): `data-orientation` (Which arrow keys move between tabs), `data-activation-direction` (Which way the last selection moved on screen. Use it to slide panels in from the right side), `data-visible` (Present once the indicator has a position. Its variables are unset until then).
- `ui-tabs-panel` (`[data-slot="tabs-panel"]`): `data-selected` (Present on the selected tab and its panel), `data-orientation` (Which arrow keys move between tabs), `data-activation-direction` (Which way the last selection moved on screen. Use it to slide panels in from the right side), `data-starting-style` (Present for a panel's first frame. Style the state you animate from), `data-ending-style` (Present while the previous panel animates out. Style the state you animate to).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element               | Attribute            | Type                         | Default        | What it does                                                                                                                        |
| --------------------- | -------------------- | ---------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-tabs>`           | `orientation`        | `"horizontal" \| "vertical"` | `"horizontal"` | Which arrow keys move between tabs: left and right, or up and down.                                                                 |
|                       | `activation`         | `"automatic" \| "manual"`    | `"automatic"`  | `"automatic"` selects a tab as soon as arrow keys focus it.                                                                         |
|                       | `loop`               | `boolean`                    | `true`         | Whether arrow keys wrap from the last tab to the first.                                                                             |
|                       | `hidden-until-found` | `boolean`                    | `false`        | Keeps hidden panels in the page as `hidden="until-found"`, so the browser's find in page can match their text and select their tab. |
|                       | `debug`              | `boolean`                    |                | Logs every change to the console, with its reason and what caused it.                                                               |
| `<ui-tabs-tab>`       | `value`              | `string`                     |                | Identifies the tab and pairs it with the panel of the same value.                                                                   |
|                       | `disabled`           | `boolean`                    |                | Keeps the tab focusable but stops it from being selected, as the tabs pattern asks.                                                 |
| `<ui-tabs-tab-icon>`  | `mirror`             | `boolean`                    | `false`        | Flips the icon horizontally in right-to-left text, for icons that point a way, like arrows and chevrons.                            |
| `<ui-tabs-indicator>` | `follow-hover`       | `boolean`                    |                | Whether it follows the tab under the pointer, and goes back to the selected one when the pointer leaves the list.                   |
| `<ui-tabs-panel>`     | `value`              | `string`                     |                | The value of the tab this panel belongs to.                                                                                         |
|                       | `keep-mounted`       | `boolean`                    | `false`        | Whether the panel stays in the page, hidden, while its tab isn't selected.                                                          |
|                       | `hidden-until-found` | `boolean`                    |                | Whether the panel stays findable with `hidden="until-found"` while its tab isn't selected.                                          |

## Example

In the ui-effect-sdk repository: `example/src/Combos.ts`, `example/src/Preferences.ts`.
