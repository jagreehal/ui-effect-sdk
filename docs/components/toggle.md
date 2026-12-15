---
title: Toggle
description: "Keep a button pressed, or group toggles with a shared value and arrow-key navigation."
---

# Toggle

<!-- Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/toggle" // registers the elements
import { Toggle, ToggleGroup, ToggleIcon } from "ui-effect-sdk/toggle"
```

Keep a button pressed, or group toggles with a shared value and arrow-key navigation.

Use the following composition to build a `ui-toggle`:

```text
ui-toggle
└── button
    └── ui-toggle-icon
```

And a `ui-toggle-group`:

```text
ui-toggle-group
├── ui-toggle
│   └── button
│       └── ui-toggle-icon
└── ui-toggle
    └── button
        └── ui-toggle-icon
```

`ui-toggle` wraps a native button, which reports its state with `aria-pressed`. `ui-toggle-icon` is optional: it holds an icon and hides it from screen readers. In a group, give each toggle a `value`; the group's value lists the pressed ones.

&lt;ui-toggle-group&gt; holds toggles that share one value, with one tab stop and arrow keys between them. `value` and `default-value` take comma-separated values.

## Bindings

| Binding       | Element             | Controlled by the Model                            |
| ------------- | ------------------- | -------------------------------------------------- |
| `Toggle`      | `<ui-toggle>`       | `Toggle.pressed`: `Schema.Boolean`                 |
| `ToggleIcon`  | `<ui-toggle-icon>`  | –                                                  |
| `ToggleGroup` | `<ui-toggle-group>` | `ToggleGroup.value`: `Schema.Array(Schema.String)` |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-toggle > button` (`[data-slot="toggle"]`): `data-pressed` (Present while pressed), `data-disabled` (Present when disabled, by its own prop or its group), `data-orientation` (Inside a group, the group's orientation), `data-has-icon` (Present while the toggle holds an icon part), `data-mixed` (Present while `pressed` is `mixed`, partly pressed).
- `ui-toggle-icon` (`[data-slot="toggle-icon"]`): `data-mirror` (Present on an icon that flips in right-to-left text, with `mirror`).
- `ui-toggle-group` (`[data-slot="toggle-group"]`): `data-orientation` (Which arrow keys move between toggles), `data-disabled` (Present when the whole group is disabled), `data-has-icons` (Present while any toggle inside holds an icon part, so toggles without one can line up).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element             | Attribute                 | Type                         | Default        | What it does                                                                                             |
| ------------------- | ------------------------- | ---------------------------- | -------------- | -------------------------------------------------------------------------------------------------------- |
| `<ui-toggle>`       | `value`                   | `string`                     |                | Identifies the toggle inside a group, whose value lists the pressed toggles' values.                     |
|                     | `disabled`                | `boolean`                    | `false`        | Stops presses.                                                                                           |
|                     | `focusable-when-disabled` | `boolean`                    | `false`        | Keeps a disabled toggle in the tab order with `aria-disabled` instead of the native attribute.           |
|                     | `debug`                   | `boolean`                    |                | Logs every change to the console, with its reason and what caused it.                                    |
| `<ui-toggle-icon>`  | `mirror`                  | `boolean`                    | `false`        | Flips the icon horizontally in right-to-left text, for icons that point a way, like arrows and chevrons. |
| `<ui-toggle-group>` | `multiple`                | `boolean`                    | `false`        | Whether several toggles can be pressed at once.                                                          |
|                     | `deselectable`            | `boolean`                    | `true`         | Whether the pressed toggle can be unpressed when only one may be pressed.                                |
|                     | `disabled`                | `boolean`                    | `false`        | Stops every toggle from being pressed.                                                                   |
|                     | `orientation`             | `"horizontal" \| "vertical"` | `"horizontal"` | Which arrow keys move between toggles: left and right, or up and down.                                   |
|                     | `loop`                    | `boolean`                    | `true`         | Whether arrow keys wrap from the last toggle to the first.                                               |
|                     | `debug`                   | `boolean`                    |                | Logs every change to the console, with its reason and what caused it.                                    |

## Example

In the ui-effect-sdk repository: `example/src/Preferences.ts`.
