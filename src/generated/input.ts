// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/input"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import type { NativeText, TextField } from "../Controlled.ts"

const InputElement = Html.customElement({
  tag: "ui-input",
  events: {
    /** Called when the user changes the value: typing (`"input-change"`), a Clear part (`"clear-press"`), a form reset (`"reset"`) or a controller (`"imperative"`). `event.preventDefault()` keeps the value as it was. */
    "valuechange": change(Schema.String)
  }
})

/**
 * Enter text, add a clear button, and connect the value to your form or state.
 *
 * @stability experimental
 */
export const Input = Object.assign(InputElement, {
  /**
   * A text field the Model owns, with its own <input>: `Input.text(h, { input: h.input, value, onChange })`.
   *
   * @stability experimental
   */
  text: <Msg, N extends NativeText<Msg>>(
    h: Html.H<Msg>,
    field: TextField<Msg, N>
  ) =>
    InputElement(h)
      .on(
        "valuechange",
        ({ reason, source, value }) => field.onChange(value, { reason, source })
      )
      .children(field.input.value(field.value), ...(field.children ?? []))
})

/**
 * <ui-input-group> holds a field with icons, text and buttons around it. Presses on its text and icons focus the field. <ui-input-clear> wraps a button that empties the field, shown while there's text to clear.
 *
 * @stability experimental
 */
export const InputGroup = Html.customElement({ tag: "ui-input-group" })

/**
 * Part of `<ui-input-group>`.
 *
 * @stability experimental
 */
export const InputClear = Html.customElement({ tag: "ui-input-clear" })
