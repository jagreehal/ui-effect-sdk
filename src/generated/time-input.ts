// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/time-input"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const TimeInputValueSchema = Schema.NullOr(Schema.String)

const TimeInputElement = Html.customElement({
  tag: "ui-time-input",
  properties: {
    value: TimeInputValueSchema
  },
  events: {
    /** Runs when the value wants to change: once every segment holds something, and again with `null` when one is emptied. `event.preventDefault()` keeps the value. */
    "valuechange": change(TimeInputValueSchema)
  }
})

/**
 * Type a time one part at a time, on the clock your user's language uses.
 *
 * @stability experimental
 */
export const TimeInput = Object.assign(TimeInputElement, {
  /**
   * Binds `value` to the Model: `TimeInput(h).pipe(TimeInput.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<"value", "valuechange", typeof TimeInputValueSchema.Type>(
    "value",
    "valuechange"
  )
})

/**
 * Part of `<ui-time-input>`.
 *
 * @stability experimental
 */
export const TimeInputSegment = Html.customElement({
  tag: "ui-time-input-segment"
})
