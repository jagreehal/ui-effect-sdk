---
title: Checkbox
description: "Choose one or more options, individually or as a group."
---

# Checkbox

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/checkbox" // registers the elements
import {
  Checkbox,
  CheckboxGroup,
  CheckboxIndicator
} from "ui-effect-sdk/checkbox"
```

Choose one or more options, individually or as a group.

Use the following composition to build a `ui-checkbox`:

```text
ui-checkbox
└── ui-checkbox-indicator
```

Wrap the checkbox and its text in a label. The indicator shows while the checkbox is checked or mixed.

&lt;ui-checkbox-group&gt; takes part in forms like native checkboxes that share a name: it submits every checked value under its `name`.

## Bindings

| Binding             | Element                   | Controlled by the Model                                                               |
| ------------------- | ------------------------- | ------------------------------------------------------------------------------------- |
| `Checkbox`          | `<ui-checkbox>`           | `Checkbox.checked`: `Schema.Union([Schema.Boolean, Schema.Literal("indeterminate")])` |
| `CheckboxIndicator` | `<ui-checkbox-indicator>` | –                                                                                     |
| `CheckboxGroup`     | `<ui-checkbox-group>`     | `CheckboxGroup.value`: `Schema.Array(Schema.String)`                                  |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-checkbox` (`[data-slot="checkbox"]`): `data-checked` (Present while checked), `data-disabled` (Present when disabled, by its own prop, a group or a `<fieldset>`), `data-readonly` (Present when read-only), `data-required` (Present when required), `data-unchecked` (Present while unchecked), `data-indeterminate` (Present while indeterminate).
- `ui-checkbox-indicator` (`[data-slot="checkbox-indicator"]`): `data-checked` (Present while checked), `data-disabled` (Present when disabled, by its own prop, a group or a `<fieldset>`), `data-readonly` (Present when read-only), `data-required` (Present when required), `data-unchecked` (Present while unchecked), `data-indeterminate` (Present while indeterminate), `data-starting-style` (Present for the indicator's first frame. Style the state you animate from), `data-ending-style` (Present while the indicator animates out. Style the state you animate to).
- `ui-checkbox-group` (`[data-slot="checkbox-group"]`): `data-disabled` (Present when the group is disabled, by its own prop or a `<fieldset>`), `data-required` (Present when at least one checkbox must be checked).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                   | Attribute      | Type      | Default | What it does                                                                                                                                  |
| ------------------------- | -------------- | --------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-checkbox>`           | `disabled`     | `boolean` |         | Disables it like a native control: it can't be focused or changed, and isn't submitted.                                                       |
|                           | `read-only`    | `boolean` |         | Keeps it focusable and submitted, but stops changes.                                                                                          |
|                           | `required`     | `boolean` |         | Blocks form submission until it's checked, with the browser's own message.                                                                    |
|                           | `name`         | `string`  |         | The name it submits under.                                                                                                                    |
|                           | `value`        | `string`  | `"on"`  | What it submits while checked.                                                                                                                |
|                           | `form`         | `string`  |         | The id of a form to belong to, when it isn't inside that form.                                                                                |
|                           | `parent`       | `boolean` | `false` | Makes it the parent of its group: it checks or unchecks every checkbox in the group, and shows checked, unchecked or indeterminate from them. |
|                           | `debug`        | `boolean` |         | Logs every change to the console, with its reason and what caused it.                                                                         |
| `<ui-checkbox-indicator>` | `keep-mounted` | `boolean` | `false` | Whether the indicator stays in the page while unchecked, so it can be styled or animated in both states.                                      |
| `<ui-checkbox-group>`     | `all-values`   | `string`  |         | Every value a parent checkbox checks.                                                                                                         |
|                           | `disabled`     | `boolean` |         | Disables every checkbox in the group, and leaves them out of the form.                                                                        |
|                           | `read-only`    | `boolean` |         | Makes every checkbox in the group read-only: focusable and submitted, but presses don't change it.                                            |
|                           | `required`     | `boolean` |         | Blocks form submission until at least one checkbox is checked, with the browser's own message.                                                |
|                           | `name`         | `string`  |         | The name every checkbox in the group submits under.                                                                                           |
|                           | `form`         | `string`  |         | The id of a form to belong to, when the group isn't inside that form.                                                                         |
|                           | `debug`        | `boolean` |         | Logs every change to the console, with its reason and what caused it.                                                                         |

## Example

In the ui-effect-sdk repository: `example/src/Preferences.ts`.
