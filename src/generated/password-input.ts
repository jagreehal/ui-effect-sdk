// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/password-input"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import type { NativeText, TextField } from "../Controlled.ts"
import { controlled } from "../Controlled.ts"

const PasswordInputVisibleSchema = Schema.Boolean

const PasswordInputElement = Html.customElement({
  tag: "ui-password-input",
  properties: {
    visible: PasswordInputVisibleSchema
  },
  events: {
    /** Called when the user changes the value: typing (`"input-change"`), a Clear part (`"clear-press"`), a form reset (`"reset"`) or a controller (`"imperative"`). `event.preventDefault()` keeps the value as it was. */
    "valuechange": change(Schema.String),
    /** Runs when the password wants to be shown or hidden: the toggle (`"toggle-press"`), submitting or resetting its form (`"form-submit"`, `"reset"`), the page being hidden (`"page-hide"`) or a controller (`"imperative"`). `event.preventDefault()` keeps it as it was; the field is a password field while the browser reads a submitted form either way. */
    "visiblechange": change(PasswordInputVisibleSchema)
  }
})

/**
 * Enter a password, show or hide it, and use it in a native form.
 *
 * @stability experimental
 */
export const PasswordInput = Object.assign(PasswordInputElement, {
  /**
   * Binds `visible` to the Model: `PasswordInput(h).pipe(PasswordInput.visible(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  visible: controlled<
    "visible",
    "visiblechange",
    typeof PasswordInputVisibleSchema.Type
  >("visible", "visiblechange"),

  /**
   * A text field the Model owns, with its own <input>: `PasswordInput.text(h, { input: h.input, value, onChange })`.
   *
   * @stability experimental
   */
  text: <Msg, N extends NativeText<Msg>>(
    h: Html.H<Msg>,
    field: TextField<Msg, N>
  ) =>
    PasswordInputElement(h)
      .on(
        "valuechange",
        ({ reason, source, value }) => field.onChange(value, { reason, source })
      )
      .children(field.input.value(field.value), ...(field.children ?? []))
})

/**
 * Part of `<ui-password-input>`.
 *
 * @stability experimental
 */
export const PasswordInputToggle = Html.customElement({
  tag: "ui-password-input-toggle"
})
