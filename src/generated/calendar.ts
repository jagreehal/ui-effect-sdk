// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/calendar"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { decoded } from "../Controlled.ts"

const CalendarElement = Html.customElement({
  tag: "ui-calendar",
  properties: {
    value: Schema.Unknown,
    month: Schema.Unknown
  },
  events: {
    /** Runs when a date is pressed (`"item-press"`), with Enter or Space too, or a controller sets the value (`"imperative"`). A range changes once both ends are picked. `event.preventDefault()` keeps the value. */
    "valuechange": change(Schema.Unknown),
    /** Runs when the months shown want to change: Previous or Next, a key moving focus to another month, a press on a day of another month, or a controller. */
    "monthchange": change(Schema.Unknown),
    /** Runs before keys, a press or `focus()` move focus to another day. Canceling keeps focus where it was. */
    "focusedchange": change(Schema.Unknown),
    /** Runs before a press starts a range, or ends it or Escape drops it, with `null`. Canceling keeps the start as it was. */
    "anchorchange": change(Schema.Unknown)
  }
})

/**
 * Choose one date, several dates, or a range from a month grid.
 *
 * @stability experimental
 */
export const Calendar = Object.assign(CalendarElement, {
  /**
   * Binds `value` to the Model; `schema` decodes what <Calendar> sends.
   *
   * @stability experimental
   */
  value: decoded("value", "valuechange"),

  /**
   * Binds `month` to the Model; `schema` decodes what <Calendar> sends.
   *
   * @stability experimental
   */
  month: decoded("month", "monthchange")
})

/**
 * Part of `<ui-calendar>` or `<ui-date-picker>`.
 *
 * @stability experimental
 */
export const CalendarHeading = Html.customElement({
  tag: "ui-calendar-heading"
})

/**
 * Part of `<ui-calendar>` or `<ui-date-picker>`.
 *
 * @stability experimental
 */
export const CalendarPrevious = Html.customElement({
  tag: "ui-calendar-previous"
})

/**
 * Part of `<ui-calendar>` or `<ui-date-picker>`.
 *
 * @stability experimental
 */
export const CalendarNext = Html.customElement({ tag: "ui-calendar-next" })

/**
 * Part of `<ui-calendar>` or `<ui-date-picker>`.
 *
 * @stability experimental
 */
export const CalendarMonthSelect = Html.customElement({
  tag: "ui-calendar-month-select"
})

/**
 * Part of `<ui-calendar>` or `<ui-date-picker>`.
 *
 * @stability experimental
 */
export const CalendarYearSelect = Html.customElement({
  tag: "ui-calendar-year-select"
})

/**
 * Part of `<ui-calendar>` or `<ui-date-picker>`.
 *
 * @stability experimental
 */
export const CalendarGrid = Html.customElement({ tag: "ui-calendar-grid" })

/**
 * The weekdays are a row group, like a <thead>, around the header row that fills the slot.
 *
 * @stability experimental
 */
export const CalendarWeekdays = Html.customElement({
  tag: "ui-calendar-weekdays"
})

/**
 * Part of `<ui-calendar>` or `<ui-date-picker>`.
 *
 * @stability experimental
 */
export const CalendarWeekday = Html.customElement({
  tag: "ui-calendar-weekday"
})

/**
 * <ui-calendar-weeks> is a row group, like a <tbody>, of rows the calendar renders. The core has no slot for it, so it's a plain element. The header row and the empty cells the calendar renders get their display here too.
 *
 * @stability experimental
 */
export const CalendarWeeks = Html.customElement({ tag: "ui-calendar-weeks" })

/**
 * Part of `<ui-calendar>` or `<ui-date-picker>`.
 *
 * @stability experimental
 */
export const CalendarWeek = Html.customElement({ tag: "ui-calendar-week" })

/**
 * Part of `<ui-calendar>` or `<ui-date-picker>`.
 *
 * @stability experimental
 */
export const CalendarDay = Html.customElement({ tag: "ui-calendar-day" })
