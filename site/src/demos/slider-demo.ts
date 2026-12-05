import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldLabel } from "ui-effect-sdk/field"
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue
} from "ui-effect-sdk/slider"

export const entries = ["slider", "field"]

const Message = UiSchema.TaggedEnum({
  ChangedVolume: { volume: Schema.Number, source: Schema.String }
})

export const Demo = Html.component({
  name: "SliderDemo",
  model: Schema.Struct({ volume: Schema.Number, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ volume: 75, source: "none yet" }),
  update: {
    ChangedVolume: ($, { volume, source }) =>
      $.evolve({ volume: () => volume, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Field(h)(
        Slider(h)
          .pipe(
            Slider.value.as(
              Schema.Number,
              model.volume,
              (volume, { source }) => Message.ChangedVolume({ volume, source })
            )
          )
          .children(
            h.div.attr("data-slot", "row").children(
              FieldLabel(h)("Volume"),
              SliderValue(h)
            ),
            SliderControl(h)(
              SliderTrack(h)(SliderIndicator(h), SliderThumb(h))
            )
          )
      ),
      h.output.attr("data-slot", "output").children(
        `Model: volume ${model.volume}, last change from ${model.source}`
      )
    )
})
