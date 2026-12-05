// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/date-picker"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled, decoded } from "../Controlled.ts"

const DatePickerOpenSchema = Schema.Boolean

const DatePickerElement = Html.customElement({
  tag: "ui-date-picker",
  properties: {
    value: Schema.Unknown,
    month: Schema.Unknown,
    open: DatePickerOpenSchema
  },
  events: {
    /** Runs when a date is picked in the calendar (`"item-press"`), a typed date is committed on Enter or blur (`"input-commit"`), a preset or Clear is pressed, the form resets, or a controller sets it. A range changes once both ends are set. `event.preventDefault()` keeps the value. */
    "valuechange": change(Schema.Unknown),
    /** Runs when the months the calendar shows want to change, as in Calendar, or a typed date or a preset turns them. */
    "monthchange": change(Schema.Unknown),
    /** Runs when the popup wants to open or close. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "openchange": change(DatePickerOpenSchema),
    /** Runs once the popup has finished opening or closing, after any animation. */
    "openchangecomplete": Schema.Unknown,
    /** Runs when `dismissible` refused a dismissal made on purpose: Escape, an outside press, back or a swipe. Focus or the window leaving is refused without it. Ask "Discard changes?" here. */
    "dismissattempt": Schema.Unknown
  }
})

/**
 * Type a date or choose one from a calendar, with support for ranges and forms.
 *
 * @stability experimental
 */
export const DatePicker = Object.assign(DatePickerElement, {
  /**
   * Binds `value` to the Model; `schema` decodes what <DatePicker> sends.
   *
   * @stability experimental
   */
  value: decoded("value", "valuechange"),

  /**
   * Binds `month` to the Model; `schema` decodes what <DatePicker> sends.
   *
   * @stability experimental
   */
  month: decoded("month", "monthchange"),

  /**
   * Binds `open` to the Model: `DatePicker(h).pipe(DatePicker.open(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  open: controlled<"open", "openchange", typeof DatePickerOpenSchema.Type>(
    "open",
    "openchange"
  )
})

/**
 * Part of `<ui-date-picker>`.
 *
 * @stability experimental
 */
export const DatePickerInput = Html.customElement({
  tag: "ui-date-picker-input"
})

/**
 * Part of `<ui-date-picker>`.
 *
 * @stability experimental
 */
export const DatePickerTrigger = Html.customElement({
  tag: "ui-date-picker-trigger"
})

/**
 * Part of `<ui-date-picker>`.
 *
 * @stability experimental
 */
export const DatePickerContent = Html.customElement({
  tag: "ui-date-picker-content"
})

/**
 * Part of `<ui-date-picker>`.
 *
 * @stability experimental
 */
export const DatePickerHint = Html.customElement({ tag: "ui-date-picker-hint" })

/**
 * Part of `<ui-date-picker>`.
 *
 * @stability experimental
 */
export const DatePickerClear = Html.customElement({
  tag: "ui-date-picker-clear"
})

/**
 * `value` is a date, or a range's two dates separated by a comma.
 *
 * @stability experimental
 */
export const DatePickerPreset = Html.customElement({
  tag: "ui-date-picker-preset"
})
