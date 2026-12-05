// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/checkbox"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const CheckboxCheckedSchema = Schema.Union([
  Schema.Boolean,
  Schema.Literal("indeterminate")
])

const CheckboxElement = Html.customElement({
  tag: "ui-checkbox",
  properties: {
    checked: CheckboxCheckedSchema
  },
  events: {
    /** Runs when a user or a form reset wants to change it. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "checkedchange": change(CheckboxCheckedSchema)
  }
})

/**
 * Choose one or more options, individually or as a group.
 *
 * @stability experimental
 */
export const Checkbox = Object.assign(CheckboxElement, {
  /**
   * Binds `checked` to the Model: `Checkbox(h).pipe(Checkbox.checked(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  checked: controlled<
    "checked",
    "checkedchange",
    typeof CheckboxCheckedSchema.Type
  >("checked", "checkedchange")
})

/**
 * Part of `<ui-checkbox>`.
 *
 * @stability experimental
 */
export const CheckboxIndicator = Html.customElement({
  tag: "ui-checkbox-indicator"
})

const CheckboxGroupValueSchema = Schema.Array(Schema.String)

const CheckboxGroupElement = Html.customElement({
  tag: "ui-checkbox-group",
  properties: {
    value: CheckboxGroupValueSchema
  },
  events: {
    /** Runs when a user or a form reset wants to change the value. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "valuechange": change(CheckboxGroupValueSchema)
  }
})

/**
 * <ui-checkbox-group> takes part in forms like native checkboxes that share a name: it submits every checked value under its `name`.
 *
 * @stability experimental
 */
export const CheckboxGroup = Object.assign(CheckboxGroupElement, {
  /**
   * Binds `value` to the Model: `CheckboxGroup(h).pipe(CheckboxGroup.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<
    "value",
    "valuechange",
    typeof CheckboxGroupValueSchema.Type
  >("value", "valuechange")
})
