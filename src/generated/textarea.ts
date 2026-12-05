// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/textarea"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import type { NativeText, TextField } from "../Controlled.ts"

const TextareaElement = Html.customElement({
  tag: "ui-textarea",
  events: {
    /** Called when the user changes the value: typing (`"input-change"`), a Clear part (`"clear-press"`), a form reset (`"reset"`) or a controller (`"imperative"`). `event.preventDefault()` keeps the value as it was. */
    "valuechange": change(Schema.String)
  }
})

/**
 * <ui-input> and <ui-textarea> wrap a native field. They mark it `data-filled` and fire `valuechange` with a reason. Put them in a <ui-field> to wire the field to its label and messages.
 *
 * @stability experimental
 */
export const Textarea = Object.assign(TextareaElement, {
  /**
   * A text field the Model owns, with its own <textarea>: `Textarea.text(h, { input: h.textarea, value, onChange })`.
   *
   * @stability experimental
   */
  text: <Msg, N extends NativeText<Msg>>(
    h: Html.H<Msg>,
    field: TextField<Msg, N>
  ) =>
    TextareaElement(h)
      .on(
        "valuechange",
        ({ reason, source, value }) => field.onChange(value, { reason, source })
      )
      .children(field.input.value(field.value), ...(field.children ?? []))
})
