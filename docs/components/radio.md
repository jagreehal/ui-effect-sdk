---
title: Radio
description: "<ui-radio-group> takes part in forms like native radios that share a name, with no hidden inputs."
---

# Radio

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/radio" // registers the elements
import { Radio, RadioGroup, RadioIndicator } from "ui-effect-sdk/radio"
```

&lt;ui-radio-group&gt; takes part in forms like native radios that share a name, with no hidden inputs. Each item is a radio, and labels work like they do for native ones.

## Bindings

| Binding          | Element                | Controlled by the Model                            |
| ---------------- | ---------------------- | -------------------------------------------------- |
| `RadioGroup`     | `<ui-radio-group>`     | `RadioGroup.value`: `Schema.NullOr(Schema.String)` |
| `Radio`          | `<ui-radio>`           | –                                                  |
| `RadioIndicator` | `<ui-radio-indicator>` | –                                                  |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-radio-group` (`[data-slot="radio-group"]`): `data-readonly` (Present when the group is read-only), `data-required` (Present when the group is required), `data-disabled` (Present when disabled, by its own prop, the group or a `<fieldset>`).
- `ui-radio` (`[data-slot="radio"]`): `data-checked` (Present on the checked radio), `data-readonly` (Present when the group is read-only), `data-required` (Present when the group is required), `data-unchecked` (Present on radios that aren't checked), `data-disabled` (Present when disabled, by its own prop, the group or a `<fieldset>`).
- `ui-radio-indicator` (`[data-slot="radio-indicator"]`): `data-checked` (Present on the checked radio), `data-readonly` (Present when the group is read-only), `data-required` (Present when the group is required), `data-unchecked` (Present on radios that aren't checked), `data-disabled` (Present when disabled, by its own prop, the group or a `<fieldset>`), `data-starting-style` (Present for the indicator's first frame. Style the state you animate from), `data-ending-style` (Present while the indicator animates out. Style the state you animate to).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                | Attribute      | Type      | Default | What it does                                                                                            |
| ---------------------- | -------------- | --------- | ------- | ------------------------------------------------------------------------------------------------------- |
| `<ui-radio-group>`     | `disabled`     | `boolean` |         | Disables every radio like native ones: they can't be focused or changed, and the value isn't submitted. |
|                        | `read-only`    | `boolean` |         | Keeps the items focusable and the value submitted, but stops changes.                                   |
|                        | `required`     | `boolean` |         | Blocks form submission until an item is checked, with the browser's own message.                        |
|                        | `name`         | `string`  |         | The name the value submits under.                                                                       |
|                        | `form`         | `string`  |         | The id of a form to belong to, when the group isn't inside that form.                                   |
|                        | `loop`         | `boolean` | `true`  | Whether arrow keys wrap from the last item to the first.                                                |
|                        | `debug`        | `boolean` |         | Logs every change to the console, with its reason and what caused it.                                   |
| `<ui-radio>`           | `value`        | `string`  |         | What the group's value becomes when this item is checked.                                               |
|                        | `disabled`     | `boolean` |         | Skips the item, like a disabled native radio: arrow keys pass it and it can't be focused or checked.    |
| `<ui-radio-indicator>` | `keep-mounted` | `boolean` | `false` | Whether the indicator stays in the page while its item is unchecked.                                    |

## Example

In the ui-effect-sdk repository: `example/src/Preferences.ts`.
