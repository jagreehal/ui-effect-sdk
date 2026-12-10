import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldDescription, FieldLabel } from "ui-effect-sdk/field"
import { Textarea } from "ui-effect-sdk/textarea"

export const entries = ["textarea", "field"]

const MAX_LENGTH = 120

const Message = UiSchema.TaggedEnum({
  WroteFeedback: { text: Schema.String, source: Schema.String }
})

export const Demo = Html.component({
  name: "TextareaDemo",
  model: Schema.Struct({ text: Schema.String, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ text: "", source: "none yet" }),
  update: {
    // Refused past the limit, so the field never holds more.
    WroteFeedback: ($, { text, source }) =>
      text.length > MAX_LENGTH
        ? $.model
        : $.evolve({ text: () => text, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Field(h).attr("name", "feedback").children(
        FieldLabel(h)("Feedback"),
        Textarea.text(h, {
          input: h.textarea.attr("placeholder", "What could we do better?"),
          value: model.text,
          onChange: (text, { source }) =>
            Message.WroteFeedback({ text, source })
        }),
        FieldDescription(h)(
          `${model.text.length} of ${MAX_LENGTH} characters`
        )
      ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.text.length} ${
          model.text.length === 1 ? "character" : "characters"
        }, last change from ${model.source}`
      )
    )
})
