---
title: Calendar
description: "Choose one date, several dates, or a range from a month grid."
---

# Calendar

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/calendar" // registers the elements
import {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarMonthSelect,
  CalendarNext,
  CalendarPrevious,
  CalendarWeek,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect
} from "ui-effect-sdk/calendar"
```

Choose one date, several dates, or a range from a month grid.

Use the following composition to build a `ui-calendar`:

```text
ui-calendar
├── ui-calendar-previous
│   └── button
├── ui-calendar-heading
├── ui-calendar-next
│   └── button
└── ui-calendar-grid
    ├── ui-calendar-weekdays
    │   └── template
    │       └── ui-calendar-weekday
    └── ui-calendar-weeks
        └── template
            └── ui-calendar-day
```

The heading names the displayed month. Previous and Next change it, and a grid holds its weekday headers and dates. Templates inside the weekdays and weeks are copied for each header and date.

An empty `ui-calendar` renders the default structure, and an empty `ui-calendar-grid` renders its headers and weeks. Write the parts out to add your classes and content. Each grid is named by its month and has the `grid` role.

&lt;ui-calendar-weeks&gt; is a row group, like a &lt;tbody&gt;, of rows the calendar renders. The core has no slot for it, so it's a plain element. The header row and the empty cells the calendar renders get their display here too.

**In Effect UI:** the children of `h.el("template")` land on the template element, not in its `content`, so ui-sdk never copies them. Render the copies yourself where the element reuses the ones it finds (a Rating's stars: one `RatingItem` per star, each with a `.key`), or leave the template out where the element has a default (a Calendar's `CalendarGrid`).

## Bindings

| Binding               | Element                      | Controlled by the Model                                    |
| --------------------- | ---------------------------- | ---------------------------------------------------------- |
| `Calendar`            | `<ui-calendar>`              | `Calendar.value(schema, …)`<br>`Calendar.month(schema, …)` |
| `CalendarHeading`     | `<ui-calendar-heading>`      | –                                                          |
| `CalendarPrevious`    | `<ui-calendar-previous>`     | –                                                          |
| `CalendarNext`        | `<ui-calendar-next>`         | –                                                          |
| `CalendarMonthSelect` | `<ui-calendar-month-select>` | –                                                          |
| `CalendarYearSelect`  | `<ui-calendar-year-select>`  | –                                                          |
| `CalendarGrid`        | `<ui-calendar-grid>`         | –                                                          |
| `CalendarWeekdays`    | `<ui-calendar-weekdays>`     | –                                                          |
| `CalendarWeekday`     | `<ui-calendar-weekday>`      | –                                                          |
| `CalendarWeeks`       | `<ui-calendar-weeks>`        | –                                                          |
| `CalendarWeek`        | `<ui-calendar-week>`         | –                                                          |
| `CalendarDay`         | `<ui-calendar-day>`          | –                                                          |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-calendar` (`[data-slot="calendar"]`): `data-mode` (How the calendar selects), `data-readonly` (Present when dates can be focused but not picked), `data-disabled` (Present on the root, grids and selects when the calendar is disabled, on a day that can't be picked, and on Previous or Next at `min` or `max`).
- `ui-calendar-previous > button` (`[data-slot="calendar-previous"]`): `data-disabled` (Present on the root, grids and selects when the calendar is disabled, on a day that can't be picked, and on Previous or Next at `min` or `max`).
- `ui-calendar-next > button` (`[data-slot="calendar-next"]`): `data-disabled` (Present on the root, grids and selects when the calendar is disabled, on a day that can't be picked, and on Previous or Next at `min` or `max`).
- `ui-calendar-month-select` (`[data-slot="calendar-month-select"]`): `data-disabled` (Present on the root, grids and selects when the calendar is disabled, on a day that can't be picked, and on Previous or Next at `min` or `max`).
- `ui-calendar-year-select` (`[data-slot="calendar-year-select"]`): `data-disabled` (Present on the root, grids and selects when the calendar is disabled, on a day that can't be picked, and on Previous or Next at `min` or `max`).
- `ui-calendar-grid` (`[data-slot="calendar-grid"]`): `data-disabled` (Present on the root, grids and selects when the calendar is disabled, on a day that can't be picked, and on Previous or Next at `min` or `max`).
- `ui-calendar-day` (`[data-slot="calendar-day"]`): `data-value` (A day's ISO date), `data-selected` (Present on selected days. In a range, every day from start to end), `data-today` (Present on today, beside `aria-current="date"`), `data-disabled` (Present on the root, grids and selects when the calendar is disabled, on a day that can't be picked, and on Previous or Next at `min` or `max`), `data-unavailable` (Present on a day `unavailable` names. It stays focusable), `data-outside` (Present on a day of the month before or after its grid's), `data-range-start` (Present on the day a range starts, including one being picked), `data-range-middle` (Present on the days inside a range, between its ends), `data-range-end` (Present on the day a range ends, including one being picked), `data-preview` (Present on the days of a range being picked, from its start to the day under the pointer or focus).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                 | Attribute           | Type                                            | Default    | What it does                                                                                                                                                    |
| ----------------------- | ------------------- | ----------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-calendar>`         | `mode`              | `"multiple" \| "single" \| "range"`             | `"single"` | How many dates it selects: one, any number, or a range from a start to an end.                                                                                  |
|                         | `min`               | `string`                                        |            | The earliest date that can be picked.                                                                                                                           |
|                         | `max`               | `string`                                        |            | The latest date that can be picked.                                                                                                                             |
|                         | `unavailable`       | `string`                                        |            | Dates that can't be picked, like booked days, as data: ISO dates, `{ from, to }`, `{ weekday: [0, 6] }` for weekends, `{ before }`, `{ after }`, or a function. |
|                         | `disabled`          | `boolean`                                       |            | Whether nothing can be picked or focused.                                                                                                                       |
|                         | `read-only`         | `boolean`                                       |            | Whether dates can be focused but not picked.                                                                                                                    |
|                         | `deselectable`      | `boolean`                                       | `false`    | Whether pressing the selected date again clears it, in `"single"` mode.                                                                                         |
|                         | `months`            | `number`                                        | `1`        | How many months show side by side, each in its own grid.                                                                                                        |
|                         | `page-by`           | `"month" \| "page"`                             | `"month"`  | Whether Previous, Next and keys turn one month, or all the months shown.                                                                                        |
|                         | `locale`            | `string`                                        |            | The language of the names and labels.                                                                                                                           |
|                         | `week-starts-on`    | `number`                                        |            | The first day of the week, 0 for Sunday.                                                                                                                        |
|                         | `weekday-format`    | `"narrow" \| "short" \| "long" \| "two-letter"` | `"short"`  | How weekday headers are written: "S", "Sun", "Sunday", or "Su" with `two-letter`.                                                                               |
|                         | `month-format`      | `"narrow" \| "short" \| "long"`                 | `"long"`   | How month names are written, in the heading and the month select.                                                                                               |
|                         | `fixed-weeks`       | `boolean`                                       | `false`    | Whether every month shows six weeks, so the calendar doesn't change height.                                                                                     |
|                         | `show-outside-days` | `boolean`                                       | `true`     | Whether the days of the months before and after show at the edges.                                                                                              |
|                         | `today`             | `string`                                        |            | Today's date, for `aria-current` and the starting month.                                                                                                        |
|                         | `time-zone`         | `string`                                        |            | The time zone that says what day today is, like `"America/New_York"`.                                                                                           |
|                         | `min-days`          | `number`                                        |            | The fewest days a range can span, counting both ends.                                                                                                           |
|                         | `max-days`          | `number`                                        |            | The most days a range can span, counting both ends.                                                                                                             |
|                         | `allow-unavailable` | `boolean`                                       |            | Whether a range may hold unavailable dates, like a stay over a booked night.                                                                                    |
|                         | `debug`             | `boolean`                                       |            | Logs every change to the console, with its reason and what caused it.                                                                                           |
| `<ui-calendar-grid>`    | `offset`            | `number`                                        | `0`        | Which of the months shown it is, from 0.                                                                                                                        |
| `<ui-calendar-weekday>` | `index`             | `number`                                        |            | The column, from 0.                                                                                                                                             |
| `<ui-calendar-day>`     | `value`             | `string`                                        |            | Its ISO date.                                                                                                                                                   |

## Example

In the ui-effect-sdk repository: `example/src/Schedule.ts`.
