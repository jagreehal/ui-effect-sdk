---
title: Date Picker
description: "Type a date or choose one from a calendar, with support for ranges and forms."
---

# Date Picker

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/date-picker" // registers the elements
import {
  DatePicker,
  DatePickerClear,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger
} from "ui-effect-sdk/date-picker"
```

Type a date or choose one from a calendar, with support for ranges and forms.

Use the following composition to build a `ui-date-picker`:

```text
ui-date-picker
├── ui-date-picker-input
│   └── input
├── ui-date-picker-trigger
│   └── button
├── ui-date-picker-hint
└── ui-date-picker-content
```

The input accepts a date, the trigger opens the calendar, and the hint describes the expected format. An empty content part renders a calendar for you.

Every Calendar part also works inside `ui-date-picker-content` and is defined by the Date Picker import. Write those parts out when you need to add styles, change the layout, or include custom day content.

An empty `ui-date-picker` renders the input, trigger, and calendar too. In range mode, it renders an input for each end. An input element wraps your native `<input>` or creates one. The trigger, Clear, and presets wrap a `<button>` or create one around their content.

**In Effect UI:** once the Model controls `value`, picking a day doesn't close the calendar by itself. Bind `open` too, and close it in `update`: `DatePicker.value`'s handler gets `reason: "item-press"` when someone picks a day, so set `open` to `false` for that reason.

## Bindings

| Binding             | Element                    | Controlled by the Model                                                                               |
| ------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------- |
| `DatePicker`        | `<ui-date-picker>`         | `DatePicker.value(schema, …)`<br>`DatePicker.month(schema, …)`<br>`DatePicker.open`: `Schema.Boolean` |
| `DatePickerInput`   | `<ui-date-picker-input>`   | –                                                                                                     |
| `DatePickerTrigger` | `<ui-date-picker-trigger>` | –                                                                                                     |
| `DatePickerContent` | `<ui-date-picker-content>` | –                                                                                                     |
| `DatePickerHint`    | `<ui-date-picker-hint>`    | –                                                                                                     |
| `DatePickerClear`   | `<ui-date-picker-clear>`   | –                                                                                                     |
| `DatePickerPreset`  | `<ui-date-picker-preset>`  | –                                                                                                     |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-date-picker` (`[data-slot="date-picker"]`): `data-mode` (How the date picker selects), `data-open` (Present while the popup is open), `data-closed` (Present while the popup is closed, including while it animates out), `data-readonly` (Present when the date can be seen but not changed), `data-disabled` (Present when the date picker is disabled), `data-invalid` (Present when an input holds text that isn't a date, or a date that can't be picked).
- `ui-date-picker-input > input` (`[data-slot="date-picker-input"]`): `data-disabled` (Present when the date picker is disabled), `data-invalid` (Present when an input holds text that isn't a date, or a date that can't be picked).
- `ui-date-picker-trigger > button` (`[data-slot="date-picker-trigger"]`): `data-open` (Present while the popup is open), `data-closed` (Present while the popup is closed, including while it animates out), `data-disabled` (Present when the date picker is disabled).
- `ui-date-picker-content` (`[data-slot="date-picker-content"]`): `data-open` (Present while the popup is open), `data-presentation` (How the popup presents this time it's open), `data-closed` (Present while the popup is closed, including while it animates out), `data-starting-style` (Present for the first frame. Style the state you animate from), `data-ending-style` (Present while the popup animates out. Style the state you animate to), `data-side` (Where the popup ended up, after flipping away from edges), `data-align` (How the popup lines up with the input).
- `ui-date-picker-clear` (`[data-slot="date-picker-clear"]`): `data-empty` (Present when there's no date to clear).
- `ui-date-picker-preset` (`[data-slot="date-picker-preset"]`): `data-selected` (Present while the preset's value is the one selected).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                    | Attribute           | Type                                                                                           | Default     | What it does                                                                                                                                                    |
| -------------------------- | ------------------- | ---------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-date-picker>`         | `min`               | `string`                                                                                       |             | The earliest date that can be picked.                                                                                                                           |
|                            | `max`               | `string`                                                                                       |             | The latest date that can be picked.                                                                                                                             |
|                            | `unavailable`       | `string`                                                                                       |             | Dates that can't be picked, like booked days, as data: ISO dates, `{ from, to }`, `{ weekday: [0, 6] }` for weekends, `{ before }`, `{ after }`, or a function. |
|                            | `disabled`          | `boolean`                                                                                      |             | Whether nothing can be picked or focused.                                                                                                                       |
|                            | `read-only`         | `boolean`                                                                                      |             | Whether dates can be focused but not picked.                                                                                                                    |
|                            | `months`            | `number`                                                                                       | `1`         | How many months show side by side, each in its own grid.                                                                                                        |
|                            | `page-by`           | `"month" \| "page"`                                                                            | `"month"`   | Whether Previous, Next and keys turn one month, or all the months shown.                                                                                        |
|                            | `locale`            | `string`                                                                                       |             | The language of the names and labels.                                                                                                                           |
|                            | `week-starts-on`    | `number`                                                                                       |             | The first day of the week, 0 for Sunday.                                                                                                                        |
|                            | `weekday-format`    | `"narrow" \| "short" \| "long" \| "two-letter"`                                                | `"short"`   | How weekday headers are written: "S", "Sun", "Sunday", or "Su" with `two-letter`.                                                                               |
|                            | `month-format`      | `"narrow" \| "short" \| "long"`                                                                | `"long"`    | How month names are written, in the heading and the month select.                                                                                               |
|                            | `fixed-weeks`       | `boolean`                                                                                      | `false`     | Whether every month shows six weeks, so the calendar doesn't change height.                                                                                     |
|                            | `show-outside-days` | `boolean`                                                                                      | `true`      | Whether the days of the months before and after show at the edges.                                                                                              |
|                            | `today`             | `string`                                                                                       |             | Today's date, for `aria-current` and the starting month.                                                                                                        |
|                            | `time-zone`         | `string`                                                                                       |             | The time zone that says what day today is, like `"America/New_York"`.                                                                                           |
|                            | `min-days`          | `number`                                                                                       |             | The fewest days a range can span, counting both ends.                                                                                                           |
|                            | `max-days`          | `number`                                                                                       |             | The most days a range can span, counting both ends.                                                                                                             |
|                            | `allow-unavailable` | `boolean`                                                                                      |             | Whether a range may hold unavailable dates, like a stay over a booked night.                                                                                    |
|                            | `container`         | `string`                                                                                       |             | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                                    |
|                            | `mode`              | `"single" \| "range"`                                                                          | `"single"`  | How many dates it selects: one, or a range from a start to an end, with an input for each.                                                                      |
|                            | `close-on-select`   | `boolean`                                                                                      | `true`      | Whether picking a date, or a range's end, or pressing a preset closes the popup.                                                                                |
|                            | `presentation`      | `"popover" \| "sheet" \| "auto"`                                                               | `"popover"` | How the popup presents.                                                                                                                                         |
|                            | `name`              | `string`                                                                                       |             | The name the date submits under, as an ISO date.                                                                                                                |
|                            | `start-name`        | `string`                                                                                       |             | The name a range's start submits under.                                                                                                                         |
|                            | `end-name`          | `string`                                                                                       |             | The name a range's end submits under.                                                                                                                           |
|                            | `form`              | `string`                                                                                       |             | The id of the form it belongs to, when it isn't inside it.                                                                                                      |
|                            | `required`          | `boolean`                                                                                      |             | Whether a date must be entered before its form submits.                                                                                                         |
|                            | `dismissible`       | `boolean`                                                                                      | `true`      | Whether Escape, an outside press, focus or the window leaving, Android's back gesture and a sheet's swipe can close it.                                         |
|                            | `debug`             | `boolean`                                                                                      |             | Logs every change to the console, with its reason and what caused it.                                                                                           |
| `<ui-date-picker-input>`   | `end`               | `boolean`                                                                                      | `false`     | Whether it's a range's end.                                                                                                                                     |
| `<ui-date-picker-content>` | `side`              | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | `"bottom"`  | Which side of the anchor the popup opens on.                                                                                                                    |
|                            | `align`             | `"center" \| "start" \| "end"`                                                                 | `"start"`   | How the popup lines up with the anchor along that side.                                                                                                         |
|                            | `side-offset`       | `number`                                                                                       | `4`         | Gap between the anchor and the popup, in pixels.                                                                                                                |
|                            | `align-offset`      | `number`                                                                                       | `0`         | Shift along the anchor, in pixels.                                                                                                                              |
|                            | `collision-padding` | `number`                                                                                       | `8`         | Space to keep from the viewport edges, in pixels.                                                                                                               |
|                            | `arrow-padding`     | `number`                                                                                       | `6`         | Space to keep between the arrow and the popup's corners, in pixels.                                                                                             |
|                            | `container`         | `string`                                                                                       |             | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                                    |
|                            | `anchor`            | `string`                                                                                       |             | Positions the popup against this instead of its trigger: an element, a CSS selector, a point like `{ x, y }`, or anything with `getBoundingClientRect()`.       |
|                            | `final-focus`       | `"none" \| string \| "trigger"`                                                                | `"trigger"` | Where focus goes when the popup closes while focus is inside it.                                                                                                |
|                            | `keep-mounted`      | `boolean`                                                                                      | `false`     | Whether the popup stays in the page, hidden, while closed.                                                                                                      |
| `<ui-date-picker-preset>`  | `value`             | `string`                                                                                       |             | The value it selects: an ISO date, or `[start, end]` in range mode.                                                                                             |

## Example

In the ui-effect-sdk repository: `example/src/Schedule.ts`.
