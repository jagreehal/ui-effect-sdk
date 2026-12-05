// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/switch"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const SwitchCheckedSchema = Schema.Boolean

const SwitchElement = Html.customElement({
  tag: "ui-switch",
  properties: {
    checked: SwitchCheckedSchema
  },
  events: {
    /** Runs when a user or a form reset wants to change it. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "checkedchange": change(SwitchCheckedSchema)
  }
})

/**
 * Turn a setting on or off.
 *
 * @stability experimental
 */
export const Switch = Object.assign(SwitchElement, {
  /**
   * Binds `checked` to the Model: `Switch(h).pipe(Switch.checked(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  checked: controlled<
    "checked",
    "checkedchange",
    typeof SwitchCheckedSchema.Type
  >("checked", "checkedchange")
})

/**
 * Part of `<ui-switch>`.
 *
 * @stability experimental
 */
export const SwitchThumb = Html.customElement({ tag: "ui-switch-thumb" })
