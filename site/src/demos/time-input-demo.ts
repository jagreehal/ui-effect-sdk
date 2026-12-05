import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldLabel } from "ui-effect-sdk/field"
import { TimeInput } from "ui-effect-sdk/time-input"

export const entries = ["time-input", "field"]

const Message = UiSchema.TaggedEnum({
  ChangedMeetingTime: {
    time: Schema.NullOr(Schema.String),
    source: Schema.String
  }
})

export const Demo = Html.component({
  name: "TimeInputDemo",
  model: Schema.Struct({
    time: Schema.NullOr(Schema.String),
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ time: "09:30", source: "none yet" }),
  update: {
    ChangedMeetingTime: ($, { time, source }) =>
      $.evolve({ time: () => time, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Field(h)(
        FieldLabel(h)("Meeting time"),
        TimeInput(h).pipe(
          TimeInput.value(
            model.time,
            (time, { source }) => Message.ChangedMeetingTime({ time, source })
          )
        )
      ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.time ?? "empty"}, last change from ${model.source}`
      )
    )
})
