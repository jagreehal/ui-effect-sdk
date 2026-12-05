// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/segmented-control"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const SegmentedControlValueSchema = Schema.NullOr(Schema.String)

const SegmentedControlElement = Html.customElement({
  tag: "ui-segmented-control",
  properties: {
    value: SegmentedControlValueSchema
  },
  events: {
    /** Runs when a user or a form reset wants to change the value. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "valuechange": change(SegmentedControlValueSchema)
  }
})

/**
 * Pick one of a few options from a row of buttons, with an indicator that slides to the choice.
 *
 * @stability experimental
 */
export const SegmentedControl = Object.assign(SegmentedControlElement, {
  /**
   * Binds `value` to the Model: `SegmentedControl(h).pipe(SegmentedControl.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<
    "value",
    "valuechange",
    typeof SegmentedControlValueSchema.Type
  >("value", "valuechange")
})

/**
 * Form-associated, so a <label> around or pointing at an item checks it.
 *
 * @stability experimental
 */
export const SegmentedControlItem = Html.customElement({
  tag: "ui-segmented-control-item"
})

/**
 * Part of `<ui-segmented-control>`.
 *
 * @stability experimental
 */
export const SegmentedControlIndicator = Html.customElement({
  tag: "ui-segmented-control-indicator"
})
