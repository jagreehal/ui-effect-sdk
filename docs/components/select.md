---
title: Select
description: "Choose one value or several from a popup list."
---

# Select

<!-- Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/select" // registers the elements
import {
  Select,
  SelectArrow,
  SelectClear,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectGroupLabel,
  SelectInput,
  SelectItem,
  SelectItemIcon,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectList,
  SelectScrollDownArrow,
  SelectScrollUpArrow,
  SelectSelectAll,
  SelectSeparator,
  SelectStatus,
  SelectTrigger,
  SelectValue,
  SelectValueIcon
} from "ui-effect-sdk/select"
```

Choose one value or several from a popup list.

Use the following composition to build a `ui-select`:

```text
ui-select
├── ui-select-label
├── ui-select-trigger
│   └── button
│       └── ui-select-value
└── ui-select-content
    ├── ui-select-item
    └── ui-select-item
```

Start with a label, a trigger, and a list of items. `ui-select-value` shows the selected item's label inside the trigger. `ui-select-label` names the trigger; inside a Field, use its `ui-field-label` instead, as the examples do.

## Bindings

| Binding                 | Element                         | Controlled by the Model                                      |
| ----------------------- | ------------------------------- | ------------------------------------------------------------ |
| `Select`                | `<ui-select>`                   | `Select.open`: `Schema.Boolean`<br>`Select.value(schema, …)` |
| `SelectLabel`           | `<ui-select-label>`             | –                                                            |
| `SelectTrigger`         | `<ui-select-trigger>`           | –                                                            |
| `SelectValue`           | `<ui-select-value>`             | –                                                            |
| `SelectClear`           | `<ui-select-clear>`             | –                                                            |
| `SelectContent`         | `<ui-select-content>`           | –                                                            |
| `SelectList`            | `<ui-select-list>`              | –                                                            |
| `SelectInput`           | `<ui-select-input>`             | –                                                            |
| `SelectEmpty`           | `<ui-select-empty>`             | –                                                            |
| `SelectStatus`          | `<ui-select-status>`            | –                                                            |
| `SelectItemText`        | `<ui-select-item-text>`         | –                                                            |
| `SelectSelectAll`       | `<ui-select-select-all>`        | –                                                            |
| `SelectItem`            | `<ui-select-item>`              | –                                                            |
| `SelectItemIndicator`   | `<ui-select-item-indicator>`    | –                                                            |
| `SelectItemIcon`        | `<ui-select-item-icon>`         | –                                                            |
| `SelectValueIcon`       | `<ui-select-value-icon>`        | –                                                            |
| `SelectGroup`           | `<ui-select-group>`             | –                                                            |
| `SelectGroupLabel`      | `<ui-select-group-label>`       | –                                                            |
| `SelectSeparator`       | `<ui-select-separator>`         | –                                                            |
| `SelectArrow`           | `<ui-select-arrow>`             | –                                                            |
| `SelectScrollUpArrow`   | `<ui-select-scroll-up-arrow>`   | –                                                            |
| `SelectScrollDownArrow` | `<ui-select-scroll-down-arrow>` | –                                                            |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-select-label` (`[data-slot="select-label"]`): `data-disabled` (Present when the select is disabled, by its own prop, a field or a `<fieldset>`), `data-readonly` (Present when the select is read-only), `data-required` (Present when the select is required).
- `ui-select-trigger > button` (`[data-slot="select-trigger"]`): `data-closed` (Present while the list is closed, including while it animates out), `data-disabled` (Present when the select or the trigger is disabled), `data-open` (Present while the list is open), `data-placeholder` (Present while nothing is selected, so the placeholder shows), `data-readonly` (Present when the select is read-only), `data-required` (Present when the select is required).
- `ui-select-value` (`[data-slot="select-value"]`): `data-placeholder` (Present while nothing is selected, so the placeholder shows).
- `ui-select-clear` (`[data-slot="select-clear"]`): `data-disabled` (Present when the select is disabled or read-only).
- `ui-select-content` (`[data-slot="select-content"]`): `data-closed` (Present while the list is closed, including while it animates out), `data-presentation` (How the list presents this time it's open), `data-open` (Present while the list is open), `data-starting-style` (Present for the first frame. Style the state you animate from), `data-ending-style` (Present while the list animates out. Style the state you animate to), `data-side` (Where the list ended up, after flipping away from edges), `data-align` (How the list lines up with the trigger), `data-modality` (Whether the keyboard or a pointer is in use, for focus styles), `data-has-icons` (Present while any item inside holds an icon part, so items without one can line up).
- `ui-select-empty` (`[data-slot="select-empty"]`): `data-loading` (Present while results load, with `status="loading"`), `data-empty` (Present while no item matches the search).
- `ui-select-status` (`[data-slot="select-status"]`): `data-loading` (Present while results load, with `status="loading"`).
- `ui-select-item-text` (`[data-slot="select-item-text"]`): `data-matched` (Present on an item's text while the search matched part of it, which is marked).
- `ui-select-select-all` (`[data-slot="select-select-all"]`): `data-disabled` (Present when nothing the select-all option covers can be chosen), `data-unchecked` (Present on a select-all option while none of its items is selected), `data-highlighted` (Present on the item with keyboard focus or under the pointer, or highlighted while focus stays in the search field).
- `ui-select-item` (`[data-slot="select-item"]`): `data-selected` (Present on selected items, and on the check inside them), `data-disabled` (Present when the item can't be chosen), `data-highlighted` (Present on the item with keyboard focus or under the pointer, or highlighted while focus stays in the search field), `data-has-icon` (Present on an item while it holds an icon part).
- `ui-select-item-indicator` (`[data-slot="select-item-indicator"]`): `data-selected` (Present on selected items, and on the check inside them).
- `ui-select-item-icon` (`[data-slot="select-item-icon"]`): `data-mirror` (Present on an icon that flips in right-to-left text, with `mirror`).
- `ui-select-arrow` (`[data-slot="select-arrow"]`): `data-closed` (Present while the list is closed, including while it animates out), `data-open` (Present while the list is open), `data-side` (Where the list ended up, after flipping away from edges), `data-align` (How the list lines up with the trigger), `data-arrow-clamped` (Present on the arrow when it stops short of the middle of the trigger, held back by `arrowPadding`).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                      | Attribute                 | Type                                                                                           | Default                                           | What it does                                                                                                                                                                                                               |
| ---------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-select>`                | `container`               | `string`                                                                                       |                                                   | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                                                                                               |
|                              | `multiple`                | `boolean`                                                                                      | `false`                                           | Whether several items can be selected.                                                                                                                                                                                     |
|                              | `query`                   | `string`                                                                                       |                                                   | The text in the search field, which filters the list.                                                                                                                                                                      |
|                              | `default-query`           | `string`                                                                                       |                                                   | The search field's text at first, when uncontrolled.                                                                                                                                                                       |
|                              | `filter`                  | `false \| "startsWith" \| "contains"`                                                          | `"contains"`                                      | How a `SelectInput` narrows the list: `"contains"`, `"startsWith"`, a function of the item and the text, whose numeric result also sorts data items, or `false` to keep every item, for results a server already filtered. |
|                              | `status`                  | `"error" \| "idle" \| "loading"`                                                               | `"idle"`                                          | Whether results are loading or failed, for the status and empty parts.                                                                                                                                                     |
|                              | `placeholder`             | `string`                                                                                       |                                                   | What the value shows while nothing is selected.                                                                                                                                                                            |
|                              | `loop`                    | `boolean`                                                                                      | `true`                                            | Whether arrow keys wrap from the last item to the first.                                                                                                                                                                   |
|                              | `virtual-focus`           | `boolean`                                                                                      | `false`                                           | Keeps focus on the trigger while the list is open, as on a native select: arrow keys, Home, End and typing move the highlight, and the trigger points at the highlighted item with `aria-activedescendant`.                |
|                              | `modal`                   | `boolean \| "pointer"`                                                                         | `"pointer", or true while it presents as a sheet` | `"pointer"`: an outside press only closes the list.                                                                                                                                                                        |
|                              | `presentation`            | `"popover" \| "sheet" \| "auto"`                                                               | `"popover"`                                       | How the list presents.                                                                                                                                                                                                     |
|                              | `disabled`                | `boolean`                                                                                      |                                                   | Disables the select like a native one: it can't be focused or changed, and the value isn't submitted.                                                                                                                      |
|                              | `read-only`               | `boolean`                                                                                      |                                                   | Keeps the select focusable and its value submitted, but stops changes.                                                                                                                                                     |
|                              | `required`                | `boolean`                                                                                      |                                                   | Blocks form submission until a value is selected, with the browser's own message.                                                                                                                                          |
|                              | `name`                    | `string`                                                                                       |                                                   | The name the value submits under.                                                                                                                                                                                          |
|                              | `form`                    | `string`                                                                                       |                                                   | The id of a form to belong to, when the select isn't inside that form.                                                                                                                                                     |
|                              | `auto-complete`           | `string`                                                                                       |                                                   | A hint for the browser's autofill, like `"country"`.                                                                                                                                                                       |
|                              | `dismissible`             | `boolean`                                                                                      | `true`                                            | Whether Escape, an outside press, focus or the window leaving, Android's back gesture and a sheet's swipe can close it.                                                                                                    |
|                              | `debug`                   | `boolean`                                                                                      |                                                   | Logs every change to the console, with its reason and what caused it.                                                                                                                                                      |
| `<ui-select-trigger>`        | `disabled`                | `boolean`                                                                                      | `false`                                           | Stops the trigger from opening the list.                                                                                                                                                                                   |
| `<ui-select-value>`          | `placeholder`             | `string`                                                                                       |                                                   | What shows while nothing is selected.                                                                                                                                                                                      |
|                              | `max-labels`              | `number`                                                                                       |                                                   | With `multiple`, how many labels show before the rest are counted, as in "Apple, Banana and 2 more", joined the way the page's language joins lists, or in English with the default `getMoreLabel`.                        |
| `<ui-select-clear>`          | `keep-mounted`            | `boolean`                                                                                      | `false`                                           | Whether the clear button stays in the page while nothing is selected.                                                                                                                                                      |
| `<ui-select-content>`        | `side`                    | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | `"bottom"`                                        | Which side of the anchor the popup opens on.                                                                                                                                                                               |
|                              | `align`                   | `"center" \| "start" \| "end"`                                                                 | `"start"`                                         | How the popup lines up with the anchor along that side.                                                                                                                                                                    |
|                              | `side-offset`             | `number`                                                                                       | `4`                                               | Gap between the anchor and the popup, in pixels.                                                                                                                                                                           |
|                              | `align-offset`            | `number`                                                                                       | `0`                                               | Shift along the anchor, in pixels.                                                                                                                                                                                         |
|                              | `collision-padding`       | `number`                                                                                       | `8`                                               | Space to keep from the viewport edges, in pixels.                                                                                                                                                                          |
|                              | `arrow-padding`           | `number`                                                                                       | `6`                                               | Space to keep between the arrow and the popup's corners, in pixels.                                                                                                                                                        |
|                              | `container`               | `string`                                                                                       |                                                   | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                                                                                               |
|                              | `anchor`                  | `string`                                                                                       |                                                   | Positions the popup against this instead of its trigger: an element, a CSS selector, a point like `{ x, y }`, or anything with `getBoundingClientRect()`.                                                                  |
|                              | `align-item-with-trigger` | `boolean`                                                                                      | `false`                                           | Whether the list overlaps the trigger so the selected item sits on it, like a native select on macOS.                                                                                                                      |
|                              | `initial-focus`           | `"none" \| string \| "auto" \| "content"`                                                      | `"auto"`                                          | Where focus goes when the list opens.                                                                                                                                                                                      |
|                              | `final-focus`             | `"none" \| string \| "trigger"`                                                                | `"trigger"`                                       | Where focus goes when the list closes while focus is inside it.                                                                                                                                                            |
|                              | `keep-mounted`            | `boolean`                                                                                      | `false`                                           | Whether the list stays in the page, hidden, while closed.                                                                                                                                                                  |
| `<ui-select-item>`           | `label`                   | `string`                                                                                       |                                                   | The text the trigger shows and typing finds, when the content isn't plain text.                                                                                                                                            |
|                              | `disabled`                | `boolean`                                                                                      |                                                   | Keeps the item from being chosen.                                                                                                                                                                                          |
|                              | `index`                   | `number`                                                                                       |                                                   | The item's position among all items, for virtualized lists that render only some.                                                                                                                                          |
|                              | `value`                   | `string`                                                                                       |                                                   | What the value becomes when the item is chosen.                                                                                                                                                                            |
| `<ui-select-item-indicator>` | `keep-mounted`            | `boolean`                                                                                      | `false`                                           | Whether the indicator stays in the page while its item isn't selected, so it can be styled or animated in both states.                                                                                                     |
| `<ui-select-item-icon>`      | `mirror`                  | `boolean`                                                                                      | `false`                                           | Flips the icon horizontally in right-to-left text, for icons that point a way, like arrows and chevrons.                                                                                                                   |

## Example

In the ui-effect-sdk repository: `example/src/Combos.ts`, `example/src/Payment.ts`.
