---
title: Autocomplete
description: "Suggest text while someone types, without limiting what they can enter."
---

# Autocomplete

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/autocomplete" // registers the elements
import {
  Autocomplete,
  AutocompleteArrow,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteItemIcon,
  AutocompleteItemText,
  AutocompleteLabel,
  AutocompleteList,
  AutocompleteSeparator,
  AutocompleteStatus,
  AutocompleteTrigger
} from "ui-effect-sdk/autocomplete"
```

Suggest text while someone types, without limiting what they can enter.

Use the following composition to build a `ui-autocomplete`:

```text
ui-autocomplete
├── ui-autocomplete-label
├── ui-autocomplete-input
│   └── input
└── ui-autocomplete-content
    ├── ui-autocomplete-empty
    └── ui-autocomplete-list
        ├── ui-autocomplete-item
        └── ui-autocomplete-item
```

Name the input, then put suggestions in a list inside the popup. `ui-autocomplete-input` wraps a native input. Each suggestion needs a unique value.

**In Effect UI:** bind the text with `Autocomplete.text(h, { input: h.input, value, onChange, children: (input) => [AutocompleteInput(h)(input), ...] })`. The caret stays where someone types, and the suggestions open as they do.

Use `Autocomplete.value` only when `update` refuses some text. Every change waits for `update`, so a refused one leaves no trace, but the caret moves to the end after each edit and typing doesn't open the suggestions. Open them in `update` when the handler's `reason` is `"input-change"`.

## Bindings

| Binding                  | Element                         | Controlled by the Model                                                                                                        |
| ------------------------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `Autocomplete`           | `<ui-autocomplete>`             | `Autocomplete.value`: `Schema.String`<br>`Autocomplete.open`: `Schema.Boolean`<br>`Autocomplete.text`, with a native `<input>` |
| `AutocompleteLabel`      | `<ui-autocomplete-label>`       | –                                                                                                                              |
| `AutocompleteInput`      | `<ui-autocomplete-input>`       | –                                                                                                                              |
| `AutocompleteTrigger`    | `<ui-autocomplete-trigger>`     | –                                                                                                                              |
| `AutocompleteClear`      | `<ui-autocomplete-clear>`       | –                                                                                                                              |
| `AutocompleteContent`    | `<ui-autocomplete-content>`     | –                                                                                                                              |
| `AutocompleteList`       | `<ui-autocomplete-list>`        | –                                                                                                                              |
| `AutocompleteItem`       | `<ui-autocomplete-item>`        | –                                                                                                                              |
| `AutocompleteItemText`   | `<ui-autocomplete-item-text>`   | –                                                                                                                              |
| `AutocompleteItemIcon`   | `<ui-autocomplete-item-icon>`   | –                                                                                                                              |
| `AutocompleteGroup`      | `<ui-autocomplete-group>`       | –                                                                                                                              |
| `AutocompleteGroupLabel` | `<ui-autocomplete-group-label>` | –                                                                                                                              |
| `AutocompleteSeparator`  | `<ui-autocomplete-separator>`   | –                                                                                                                              |
| `AutocompleteEmpty`      | `<ui-autocomplete-empty>`       | –                                                                                                                              |
| `AutocompleteStatus`     | `<ui-autocomplete-status>`      | –                                                                                                                              |
| `AutocompleteArrow`      | `<ui-autocomplete-arrow>`       | –                                                                                                                              |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-autocomplete-label` (`[data-slot="autocomplete-label"]`): `data-disabled` (Present when the field is disabled, by its own prop, a field or a `<fieldset>`), `data-readonly` (Present when the field is read-only), `data-required` (Present when the field is required).
- `ui-autocomplete-input > input` (`[data-slot="autocomplete-input"]`): `data-closed` (Present while the suggestions are closed, including while they animate out), `data-open` (Present while the suggestions are open), `data-disabled` (Present when the field is disabled, by its own prop, a field or a `<fieldset>`), `data-readonly` (Present when the field is read-only), `data-required` (Present when the field is required).
- `ui-autocomplete-trigger` (`[data-slot="autocomplete-trigger"]`): `data-closed` (Present while the suggestions are closed, including while they animate out), `data-open` (Present while the suggestions are open), `data-disabled` (Present when the field is disabled, by its own prop, a field or a `<fieldset>`), `data-readonly` (Present when the field is read-only), `data-required` (Present when the field is required).
- `ui-autocomplete-clear` (`[data-slot="autocomplete-clear"]`): `data-disabled` (Present when the field is disabled or read-only).
- `ui-autocomplete-content` (`[data-slot="autocomplete-content"]`): `data-closed` (Present while the suggestions are closed, including while they animate out), `data-presentation` (How the suggestions present this time they're open), `data-open` (Present while the suggestions are open), `data-starting-style` (Present for the first frame. Style the state you animate from), `data-ending-style` (Present while the list animates out. Style the state you animate to), `data-side` (Where the suggestions ended up, after flipping away from edges), `data-align` (How the suggestions line up with the field), `data-modality` (Whether the keyboard or a pointer moves the highlight. Style a focus ring for the keyboard only), `data-has-icons` (Present while any suggestion inside holds an icon part, so items without one can line up).
- `ui-autocomplete-item` (`[data-slot="autocomplete-item"]`): `data-disabled` (Present when the suggestion can't be chosen. Arrow keys skip it), `data-highlighted` (Present on the highlighted suggestion, which Enter fills in. Focus stays in the field), `data-has-icon` (Present on a suggestion while it holds an icon part).
- `ui-autocomplete-item-text` (`[data-slot="autocomplete-item-text"]`): `data-matched` (Present on a suggestion's text while the field's text matched part of it, which is marked).
- `ui-autocomplete-item-icon` (`[data-slot="autocomplete-item-icon"]`): `data-mirror` (Present on an icon that flips in right-to-left text, with `mirror`).
- `ui-autocomplete-empty` (`[data-slot="autocomplete-empty"]`): `data-loading` (Present while results load, with `status="loading"`), `data-empty` (Present while no suggestion matches).
- `ui-autocomplete-status` (`[data-slot="autocomplete-status"]`): `data-loading` (Present while results load, with `status="loading"`).
- `ui-autocomplete-arrow` (`[data-slot="autocomplete-arrow"]`): `data-closed` (Present while the suggestions are closed, including while they animate out), `data-open` (Present while the suggestions are open), `data-side` (Where the suggestions ended up, after flipping away from edges), `data-align` (How the suggestions line up with the field), `data-arrow-clamped` (Present on the arrow when it stops short of the middle of the field, held back by `arrowPadding`).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                       | Attribute           | Type                                                                                           | Default                                       | What it does                                                                                                                                                                                                                                        |
| ----------------------------- | ------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-autocomplete>`           | `container`         | `string`                                                                                       |                                               | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                                                                                                                        |
|                               | `filter`            | `false \| "startsWith" \| "contains" \| "fuzzy"`                                               | `"contains"`                                  | How typing narrows the suggestions: `"contains"`, `"startsWith"`, `"fuzzy"`, a function of the item and the text, or `false` to keep every one, for results a server already filtered.                                                              |
|                               | `inline-complete`   | `boolean`                                                                                      | `false`                                       | Whether typing completes the text with the first suggestion that starts with it, with the rest selected after the caret: ArrowRight or End accepts it, Backspace and Escape take it back out, and arrow keys fill in the suggestion they highlight. |
|                               | `auto-highlight`    | `boolean`                                                                                      | `false`                                       | Whether the first suggestion is highlighted while typing, so Enter chooses it.                                                                                                                                                                      |
|                               | `open-on-focus`     | `boolean`                                                                                      | `false`                                       | Whether the suggestions open when the field gets focus, like recent searches, even before anything is typed.                                                                                                                                        |
|                               | `submit-on-select`  | `boolean`                                                                                      | `false`                                       | Whether choosing a suggestion submits, like a search box: `submit` runs, then the form submits.                                                                                                                                                     |
|                               | `status`            | `"error" \| "idle" \| "loading"`                                                               | `"idle"`                                      | Whether results are loading or failed, for the empty and status parts.                                                                                                                                                                              |
|                               | `loop`              | `boolean`                                                                                      | `true`                                        | Whether arrow keys wrap from the last suggestion to the first.                                                                                                                                                                                      |
|                               | `modal`             | `boolean \| "pointer"`                                                                         | `false, or true while it presents as a sheet` | `false`: the page stays usable while the suggestions are open.                                                                                                                                                                                      |
|                               | `presentation`      | `"popover" \| "sheet" \| "auto"`                                                               | `"popover"`                                   | How the suggestions present.                                                                                                                                                                                                                        |
|                               | `disabled`          | `boolean`                                                                                      |                                               | Disables the field like a native input: it can't be focused or changed, and its text isn't submitted.                                                                                                                                               |
|                               | `read-only`         | `boolean`                                                                                      |                                               | Keeps the field focusable and its text submitted, but stops changes.                                                                                                                                                                                |
|                               | `required`          | `boolean`                                                                                      |                                               | Blocks form submission while the field is empty, with the browser's own message.                                                                                                                                                                    |
|                               | `name`              | `string`                                                                                       |                                               | The name the text submits under.                                                                                                                                                                                                                    |
|                               | `form`              | `string`                                                                                       |                                               | The id of a form to belong to, when the field isn't inside that form.                                                                                                                                                                               |
|                               | `dismissible`       | `boolean`                                                                                      | `true`                                        | Whether Escape, an outside press, focus or the window leaving, Android's back gesture and a sheet's swipe can close it.                                                                                                                             |
|                               | `debug`             | `boolean`                                                                                      |                                               | Logs every change to the console, with its reason and what caused it.                                                                                                                                                                               |
| `<ui-autocomplete-clear>`     | `keep-mounted`      | `boolean`                                                                                      | `false`                                       | Whether the clear button stays in the page while the field is empty.                                                                                                                                                                                |
| `<ui-autocomplete-content>`   | `side`              | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | `"bottom"`                                    | Which side of the anchor the popup opens on.                                                                                                                                                                                                        |
|                               | `align`             | `"center" \| "start" \| "end"`                                                                 | `"start"`                                     | How the popup lines up with the anchor along that side.                                                                                                                                                                                             |
|                               | `side-offset`       | `number`                                                                                       | `4`                                           | Gap between the anchor and the popup, in pixels.                                                                                                                                                                                                    |
|                               | `align-offset`      | `number`                                                                                       | `0`                                           | Shift along the anchor, in pixels.                                                                                                                                                                                                                  |
|                               | `collision-padding` | `number`                                                                                       | `8`                                           | Space to keep from the viewport edges, in pixels.                                                                                                                                                                                                   |
|                               | `arrow-padding`     | `number`                                                                                       | `6`                                           | Space to keep between the arrow and the popup's corners, in pixels.                                                                                                                                                                                 |
|                               | `container`         | `string`                                                                                       |                                               | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                                                                                                                        |
|                               | `anchor`            | `string`                                                                                       |                                               | Positions the popup against this instead of its trigger: an element, a CSS selector, a point like `{ x, y }`, or anything with `getBoundingClientRect()`.                                                                                           |
|                               | `keep-mounted`      | `boolean`                                                                                      | `false`                                       | Whether the suggestions stay in the page, hidden, while closed.                                                                                                                                                                                     |
| `<ui-autocomplete-item>`      | `value`             | `string`                                                                                       |                                               | Identifies the suggestion.                                                                                                                                                                                                                          |
|                               | `label`             | `string`                                                                                       |                                               | The text the field gets and filtering matches, when the content isn't plain text.                                                                                                                                                                   |
|                               | `keywords`          | `string`                                                                                       |                                               | More words filtering matches.                                                                                                                                                                                                                       |
|                               | `disabled`          | `boolean`                                                                                      |                                               | Keeps the suggestion from being chosen.                                                                                                                                                                                                             |
|                               | `index`             | `number`                                                                                       |                                               | The suggestion's position among all visible ones, for virtualized lists that render only some.                                                                                                                                                      |
| `<ui-autocomplete-item-icon>` | `mirror`            | `boolean`                                                                                      | `false`                                       | Flips the icon horizontally in right-to-left text, for icons that point a way, like arrows and chevrons.                                                                                                                                            |
