import { Icon } from "#site/lib/icon"
import { CheckIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Checkbox, CheckboxIndicator } from "ui-effect-sdk/checkbox"

export const entries = ["checkbox"]

const Message = UiSchema.TaggedEnum({
  ToggledTerms: { accepted: Schema.Boolean, source: Schema.String }
})

export const Demo = Html.component({
  name: "CheckboxDemo",
  model: Schema.Struct({ accepted: Schema.Boolean, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ accepted: false, source: "none yet" }),
  update: {
    ToggledTerms: ($, { accepted, source }) =>
      $.evolve({ accepted: () => accepted, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.label.attr("data-slot", "label").children(
        Checkbox(h)
          .pipe(Checkbox.checked.as(
            Schema.Boolean,
            model.accepted,
            (accepted, { source }) => Message.ToggledTerms({ accepted, source })
          ))
          .children(CheckboxIndicator(h)(Icon(h, CheckIcon))),
        "Accept terms and conditions"
      ),
      h.output.attr("data-slot", "output").children(
        `Model: ${
          model.accepted ? "accepted" : "not accepted"
        }, last change from ${model.source}`
      )
    )
})
