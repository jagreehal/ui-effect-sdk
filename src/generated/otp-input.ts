// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/otp-input"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const OtpInputValueSchema = Schema.String

const OtpInputElement = Html.customElement({
  tag: "ui-otp-input",
  properties: {
    value: OtpInputValueSchema
  },
  events: {
    /** Runs when the code changes: typing or deleting (`"input-change"`), a paste (`"paste"`), the browser's undo and redo, a form reset, or a controller. Autofill and codes from the keyboard's suggestions are `"input-change"`. `event.preventDefault()` keeps the code as it was. */
    "valuechange": change(OtpInputValueSchema),
    /** Runs when a change fills every slot, with the whole code, like to verify it. A controller filling it counts, so does a code that changes while full. */
    "valuecommit": change(Schema.String)
  }
})

/**
 * Enter a one-time code with support for pasting, autofill, and native form validation.
 *
 * @stability experimental
 */
export const OtpInput = Object.assign(OtpInputElement, {
  /**
   * Binds `value` to the Model: `OtpInput(h).pipe(OtpInput.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<"value", "valuechange", typeof OtpInputValueSchema.Type>(
    "value",
    "valuechange"
  )
})

/**
 * Part of `<ui-otp-input>`.
 *
 * @stability experimental
 */
export const OtpInputControl = Html.customElement({
  tag: "ui-otp-input-control"
})

/**
 * Part of `<ui-otp-input>`.
 *
 * @stability experimental
 */
export const OtpInputGroup = Html.customElement({ tag: "ui-otp-input-group" })

/**
 * Part of `<ui-otp-input>`.
 *
 * @stability experimental
 */
export const OtpInputSlot = Html.customElement({ tag: "ui-otp-input-slot" })

/**
 * Part of `<ui-otp-input>`.
 *
 * @stability experimental
 */
export const OtpInputSeparator = Html.customElement({
  tag: "ui-otp-input-separator"
})
