import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldLabel } from "ui-effect-sdk/field"
import { Radio, RadioGroup, RadioIndicator } from "ui-effect-sdk/radio"

export const entries = ["radio", "field"]

const speeds = [
  { value: "standard", label: "Standard, 5 to 7 days" },
  { value: "express", label: "Express, 2 to 3 days" },
  { value: "overnight", label: "Overnight" }
]

const Message = UiSchema.TaggedEnum({
  ChoseSpeed: { speed: Schema.NullOr(Schema.String), source: Schema.String }
})

export const Demo = Html.component({
  name: "RadioDemo",
  model: Schema.Struct({
    speed: Schema.NullOr(Schema.String),
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ speed: "standard", source: "none yet" }),
  update: {
    ChoseSpeed: ($, { speed, source }) =>
      $.evolve({ speed: () => speed, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Field(h)(
        FieldLabel(h)("Shipping speed"),
        RadioGroup(h)
          .pipe(
            RadioGroup.value(
              model.speed,
              (speed, { source }) => Message.ChoseSpeed({ speed, source })
            )
          )
          .children(
            ...speeds.map((speed) =>
              h.label.attr("data-slot", "label").children(
                Radio(h).attr("value", speed.value).children(RadioIndicator(h)),
                speed.label
              )
            )
          )
      ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.speed ?? "none"}, last change from ${model.source}`
      )
    )
})
