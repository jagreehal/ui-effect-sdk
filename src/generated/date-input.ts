// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/date-input"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const DateInputValueSchema = Schema.NullOr(Schema.String)

const DateInputElement = Html.customElement({
  tag: "ui-date-input",
  properties: {
    value: DateInputValueSchema
  },
  events: {
    /** Runs when the value wants to change: once every segment holds something, and again with `null` when one is emptied. `event.preventDefault()` keeps the value. */
    "valuechange": change(DateInputValueSchema)
  }
})

/**
 * Type a date one part at a time, in the order your user's language writes it.
 *
 * @stability experimental
 */
export const DateInput = Object.assign(DateInputElement, {
  /**
   * Binds `value` to the Model: `DateInput(h).pipe(DateInput.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<"value", "valuechange", typeof DateInputValueSchema.Type>(
    "value",
    "valuechange"
  )
})

/**
 * Part of `<ui-date-input>`.
 *
 * @stability experimental
 */
export const DateInputSegment = Html.customElement({
  tag: "ui-date-input-segment"
})
