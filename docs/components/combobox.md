---
title: Combobox
description: "Search a list of options and choose one or several values."
---

# Combobox

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/combobox" // registers the elements
import {
  Combobox,
  ComboboxArrow,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxChipsOverflow,
  ComboboxClear,
  ComboboxContent,
  ComboboxCreate,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIcon,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxSelectAll,
  ComboboxSeparator,
  ComboboxStatus,
  ComboboxTrigger,
  ComboboxValueIcon
} from "ui-effect-sdk/combobox"
```

Search a list of options and choose one or several values.

Use the following composition to build a `ui-combobox`:

```text
ui-combobox
├── ui-combobox-label
├── ui-combobox-input
│   └── input
└── ui-combobox-content
    └── ui-combobox-list
        ├── ui-combobox-item
        └── ui-combobox-item
```

Name the input, give each option a unique value, and put the options in a list inside the popup. `ui-combobox-input` wraps a native input. The label names the input; choosing an option puts its label in the input.

## Bindings

| Binding                 | Element                        | Controlled by the Model                                          |
| ----------------------- | ------------------------------ | ---------------------------------------------------------------- |
| `Combobox`              | `<ui-combobox>`                | `Combobox.open`: `Schema.Boolean`<br>`Combobox.value(schema, …)` |
| `ComboboxLabel`         | `<ui-combobox-label>`          | –                                                                |
| `ComboboxInput`         | `<ui-combobox-input>`          | –                                                                |
| `ComboboxTrigger`       | `<ui-combobox-trigger>`        | –                                                                |
| `ComboboxClear`         | `<ui-combobox-clear>`          | –                                                                |
| `ComboboxContent`       | `<ui-combobox-content>`        | –                                                                |
| `ComboboxList`          | `<ui-combobox-list>`           | –                                                                |
| `ComboboxItem`          | `<ui-combobox-item>`           | –                                                                |
| `ComboboxItemIndicator` | `<ui-combobox-item-indicator>` | –                                                                |
| `ComboboxItemIcon`      | `<ui-combobox-item-icon>`      | –                                                                |
| `ComboboxValueIcon`     | `<ui-combobox-value-icon>`     | –                                                                |
| `ComboboxGroup`         | `<ui-combobox-group>`          | –                                                                |
| `ComboboxGroupLabel`    | `<ui-combobox-group-label>`    | –                                                                |
| `ComboboxSeparator`     | `<ui-combobox-separator>`      | –                                                                |
| `ComboboxCreate`        | `<ui-combobox-create>`         | –                                                                |
| `ComboboxEmpty`         | `<ui-combobox-empty>`          | –                                                                |
| `ComboboxStatus`        | `<ui-combobox-status>`         | –                                                                |
| `ComboboxChips`         | `<ui-combobox-chips>`          | –                                                                |
| `ComboboxChip`          | `<ui-combobox-chip>`           | –                                                                |
| `ComboboxChipsOverflow` | `<ui-combobox-chips-overflow>` | –                                                                |
| `ComboboxItemText`      | `<ui-combobox-item-text>`      | –                                                                |
| `ComboboxSelectAll`     | `<ui-combobox-select-all>`     | –                                                                |
| `ComboboxChipRemove`    | `<ui-combobox-chip-remove>`    | –                                                                |
| `ComboboxArrow`         | `<ui-combobox-arrow>`          | –                                                                |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-combobox-label` (`[data-slot="combobox-label"]`): `data-disabled` (Present when the combobox is disabled, by its own prop, a field or a `<fieldset>`), `data-readonly` (Present when the combobox is read-only), `data-required` (Present when the combobox is required).
- `ui-combobox-input > input` (`[data-slot="combobox-input"]`): `data-closed` (Present while the list is closed, including while it animates out), `data-open` (Present while the list is open), `data-disabled` (Present when the combobox is disabled, by its own prop, a field or a `<fieldset>`), `data-readonly` (Present when the combobox is read-only), `data-required` (Present when the combobox is required).
- `ui-combobox-trigger` (`[data-slot="combobox-trigger"]`): `data-closed` (Present while the list is closed, including while it animates out), `data-open` (Present while the list is open), `data-disabled` (Present when the combobox is disabled, by its own prop, a field or a `<fieldset>`), `data-readonly` (Present when the combobox is read-only), `data-required` (Present when the combobox is required).
- `ui-combobox-clear` (`[data-slot="combobox-clear"]`): `data-disabled` (Present when the combobox is disabled or read-only).
- `ui-combobox-content` (`[data-slot="combobox-content"]`): `data-closed` (Present while the list is closed, including while it animates out), `data-presentation` (How the list presents this time it's open), `data-open` (Present while the list is open), `data-starting-style` (Present for the first frame. Style the state you animate from), `data-ending-style` (Present while the list animates out. Style the state you animate to), `data-side` (Where the list ended up, after flipping away from edges), `data-align` (How the list lines up with the input), `data-modality` (Whether the keyboard or a pointer moves the highlight. Style a focus ring for the keyboard only), `data-has-icons` (Present while any item inside holds an icon part, so items without one can line up).
- `ui-combobox-item` (`[data-slot="combobox-item"]`): `data-selected` (Present on selected items, and on the check inside them), `data-disabled` (Present when the item can't be chosen, or `maxSelected` is reached), `data-highlighted` (Present on the highlighted item. Focus stays in the input), `data-has-icon` (Present on an item while it holds an icon part).
- `ui-combobox-item-indicator` (`[data-slot="combobox-item-indicator"]`): `data-selected` (Present on selected items, and on the check inside them).
- `ui-combobox-item-icon` (`[data-slot="combobox-item-icon"]`): `data-mirror` (Present on an icon that flips in right-to-left text, with `mirror`).
- `ui-combobox-create` (`[data-slot="combobox-create"]`): `data-highlighted` (Present while the create option is highlighted), `data-pending` (Present while the Promise `onCreate` returned is running).
- `ui-combobox-empty` (`[data-slot="combobox-empty"]`): `data-loading` (Present while results load, with `status="loading"`), `data-empty` (Present while no item matches).
- `ui-combobox-status` (`[data-slot="combobox-status"]`): `data-loading` (Present while results load, with `status="loading"`).
- `ui-combobox-chips` (`[data-slot="combobox-chips"]`): `data-disabled` (Present when the combobox is disabled, by its own prop, a field or a `<fieldset>`), `data-readonly` (Present when the combobox is read-only), `data-required` (Present when the combobox is required).
- `ui-combobox-chip` (`[data-slot="combobox-chip"]`): `data-value` (The chip's value, as the string it submits as), `data-disabled` (Present when the combobox is disabled or read-only, so the chip can't be removed).
- `ui-combobox-item-text` (`[data-slot="combobox-item-text"]`): `data-matched` (Present on an item's text while the input's text matched part of it, which is marked).
- `ui-combobox-select-all` (`[data-slot="combobox-select-all"]`): `data-disabled` (Present when nothing the select-all option covers can be chosen, or choosing them all would pass `maxSelected`), `data-unchecked` (Present on a select-all option while none of its items is selected), `data-highlighted` (Present on the highlighted item. Focus stays in the input).
- `ui-combobox-chip-remove` (`[data-slot="combobox-chip-remove"]`): `data-disabled` (Present when the combobox is disabled or read-only).
- `ui-combobox-arrow` (`[data-slot="combobox-arrow"]`): `data-closed` (Present while the list is closed, including while it animates out), `data-open` (Present while the list is open), `data-side` (Where the list ended up, after flipping away from edges), `data-align` (How the list lines up with the input), `data-arrow-clamped` (Present on the arrow when it stops short of the middle of the input, held back by `arrowPadding`).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                        | Attribute              | Type                                                                                           | Default                                       | What it does                                                                                                                                                                                                      |
| ------------------------------ | ---------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-combobox>`                | `container`            | `string`                                                                                       |                                               | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                                                                                      |
|                                | `query`                | `string`                                                                                       |                                               | The input's text, which filters the list.                                                                                                                                                                         |
|                                | `default-query`        | `string`                                                                                       |                                               | The input's text at first, when uncontrolled.                                                                                                                                                                     |
|                                | `multiple`             | `boolean`                                                                                      | `false`                                       | Whether several items can be selected.                                                                                                                                                                            |
|                                | `max-selected`         | `number`                                                                                       |                                               | With `multiple`, how many items can be selected.                                                                                                                                                                  |
|                                | `pending-announcement` | `string`                                                                                       | `"Loading"`                                   | What screen readers hear once the Create part's `create` has been pending for a second, so a slow action doesn't pass in silence.                                                                                 |
|                                | `filter`               | `false \| "startsWith" \| "contains"`                                                          | `"contains"`                                  | How typing narrows the list: `"contains"`, `"startsWith"`, a function of the item and the text, whose numeric result also sorts data items, or `false` to keep every item, for results a server already filtered. |
|                                | `auto-highlight`       | `boolean \| "always" \| "selected"`                                                            | `false`                                       | Whether the first matching item is highlighted while typing, so Enter chooses it.                                                                                                                                 |
|                                | `keep-query`           | `boolean`                                                                                      | `false`                                       | With `multiple`, whether the input keeps its text after an item is chosen.                                                                                                                                        |
|                                | `allow-custom-value`   | `boolean`                                                                                      | `false`                                       | Whether text that matches no item becomes the value, when Enter is pressed with nothing highlighted, or, without `multiple`, when the list closes.                                                                |
|                                | `status`               | `"error" \| "idle" \| "loading"`                                                               | `"idle"`                                      | Whether results are loading or failed, for the status and empty parts.                                                                                                                                            |
|                                | `loop`                 | `boolean`                                                                                      | `true`                                        | Whether arrow keys wrap from the last item to the first.                                                                                                                                                          |
|                                | `modal`                | `boolean \| "pointer"`                                                                         | `false, or true while it presents as a sheet` | `false`: the page stays usable while the list is open.                                                                                                                                                            |
|                                | `presentation`         | `"popover" \| "sheet" \| "auto"`                                                               | `"popover"`                                   | How the list presents.                                                                                                                                                                                            |
|                                | `disabled`             | `boolean`                                                                                      |                                               | Disables the combobox like a native input: it can't be focused or changed, and the value isn't submitted.                                                                                                         |
|                                | `read-only`            | `boolean`                                                                                      |                                               | Keeps the combobox focusable and its value submitted, but stops changes.                                                                                                                                          |
|                                | `required`             | `boolean`                                                                                      |                                               | Blocks form submission until a value is selected, with the browser's own message.                                                                                                                                 |
|                                | `name`                 | `string`                                                                                       |                                               | The name the value submits under.                                                                                                                                                                                 |
|                                | `form`                 | `string`                                                                                       |                                               | The id of a form to belong to, when the combobox isn't inside that form.                                                                                                                                          |
|                                | `dismissible`          | `boolean`                                                                                      | `true`                                        | Whether Escape, an outside press, focus or the window leaving, Android's back gesture and a sheet's swipe can close it.                                                                                           |
|                                | `debug`                | `boolean`                                                                                      |                                               | Logs every change to the console, with its reason and what caused it.                                                                                                                                             |
| `<ui-combobox-clear>`          | `keep-mounted`         | `boolean`                                                                                      | `false`                                       | Whether the clear button stays in the page while there's nothing to clear.                                                                                                                                        |
| `<ui-combobox-content>`        | `side`                 | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | `"bottom"`                                    | Which side of the anchor the popup opens on.                                                                                                                                                                      |
|                                | `align`                | `"center" \| "start" \| "end"`                                                                 | `"start"`                                     | How the popup lines up with the anchor along that side.                                                                                                                                                           |
|                                | `side-offset`          | `number`                                                                                       | `4`                                           | Gap between the anchor and the popup, in pixels.                                                                                                                                                                  |
|                                | `align-offset`         | `number`                                                                                       | `0`                                           | Shift along the anchor, in pixels.                                                                                                                                                                                |
|                                | `collision-padding`    | `number`                                                                                       | `8`                                           | Space to keep from the viewport edges, in pixels.                                                                                                                                                                 |
|                                | `arrow-padding`        | `number`                                                                                       | `6`                                           | Space to keep between the arrow and the popup's corners, in pixels.                                                                                                                                               |
|                                | `container`            | `string`                                                                                       |                                               | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                                                                                      |
|                                | `anchor`               | `string`                                                                                       |                                               | Positions the popup against this instead of its trigger: an element, a CSS selector, a point like `{ x, y }`, or anything with `getBoundingClientRect()`.                                                         |
|                                | `keep-mounted`         | `boolean`                                                                                      | `false`                                       | Whether the list stays in the page, hidden, while closed.                                                                                                                                                         |
| `<ui-combobox-item>`           | `label`                | `string`                                                                                       |                                               | The text the input shows once chosen, and filtering matches, when the content isn't plain text.                                                                                                                   |
|                                | `keywords`             | `string`                                                                                       |                                               | More words filtering matches.                                                                                                                                                                                     |
|                                | `disabled`             | `boolean`                                                                                      |                                               | Keeps the item from being chosen.                                                                                                                                                                                 |
|                                | `index`                | `number`                                                                                       |                                               | The item's position among all visible items, for virtualized lists that render only some.                                                                                                                         |
|                                | `value`                | `string`                                                                                       |                                               | What the value becomes when the item is chosen.                                                                                                                                                                   |
| `<ui-combobox-item-indicator>` | `keep-mounted`         | `boolean`                                                                                      | `false`                                       | Whether the indicator stays in the page while its item isn't selected.                                                                                                                                            |
| `<ui-combobox-item-icon>`      | `mirror`               | `boolean`                                                                                      | `false`                                       | Flips the icon horizontally in right-to-left text, for icons that point a way, like arrows and chevrons.                                                                                                          |
| `<ui-combobox-create>`         | `min-length`           | `number`                                                                                       | `1`                                           | How many characters the text needs before the option shows.                                                                                                                                                       |
| `<ui-combobox-chip>`           | `value`                | `string`                                                                                       |                                               | The selected value this chip shows.                                                                                                                                                                               |

## Example

In the ui-effect-sdk repository: `example/src/Combos.ts`, `example/src/Preferences.ts`.
