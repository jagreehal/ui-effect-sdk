import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Label } from "ui-effect-sdk/label"
import { Radio, RadioGroup, RadioIndicator } from "ui-effect-sdk/radio"

export const entries = ["label", "radio"]

const speeds = [
  { value: "standard", label: "Standard" },
  { value: "express", label: "Express" },
  { value: "overnight", label: "Overnight" }
]

const Message = UiSchema.TaggedEnum({
  ChoseSpeed: { speed: Schema.NullOr(Schema.String), source: Schema.String }
})

export const Demo = Html.component({
  name: "LabelDemo",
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
      Label(h).attr("for", "shipping-speed").children("Shipping speed"),
      RadioGroup(h)
        .attr("id", "shipping-speed")
        .pipe(
          RadioGroup.value(
            model.speed,
            (speed, { source }) => Message.ChoseSpeed({ speed, source })
          )
        )
        .children(
          ...speeds.map((speed) =>
            Label(h).key(speed.value).children(
              Radio(h).attr("value", speed.value).children(RadioIndicator(h)),
              speed.label
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.speed ?? "none"}, last change from ${model.source}`
      )
    )
})
