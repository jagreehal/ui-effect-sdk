import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DateInput } from "ui-effect-sdk/date-input"
import { Field, FieldLabel } from "ui-effect-sdk/field"

export const entries = ["date-input", "field"]

const Message = UiSchema.TaggedEnum({
  ChangedStartDate: {
    start: Schema.NullOr(Schema.String),
    source: Schema.String
  }
})

export const Demo = Html.component({
  name: "DateInputDemo",
  model: Schema.Struct({
    start: Schema.NullOr(Schema.String),
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ start: "2026-03-16", source: "none yet" }),
  update: {
    ChangedStartDate: ($, { start, source }) =>
      $.evolve({ start: () => start, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Field(h)(
        FieldLabel(h)("Start date"),
        DateInput(h)
          .attr("locale", "en-US")
          .pipe(
            DateInput.value(
              model.start,
              (start, { source }) => Message.ChangedStartDate({ start, source })
            )
          )
      ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.start ?? "empty"}, last change from ${model.source}`
      )
    )
})
