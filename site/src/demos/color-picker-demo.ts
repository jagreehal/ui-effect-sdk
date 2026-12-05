import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem
} from "ui-effect-sdk/color-picker"

export const entries = ["color-picker"]

const presets = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#0ea5e9",
  "#6366f1",
  "#a855f7",
  "#ec4899"
]

const Message = UiSchema.TaggedEnum({
  ChangedColor: { color: Schema.String, source: Schema.String }
})

export const Demo = Html.component({
  name: "ColorPickerDemo",
  model: Schema.Struct({ color: Schema.String, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ color: "#0ea5e9", source: "none yet" }),
  update: {
    ChangedColor: ($, { color, source }) =>
      $.evolve({ color: () => color, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      ColorPicker(h)
        .attr("aria-label", "Brand color")
        .attr("format", "hex")
        .pipe(
          ColorPicker.value(
            model.color,
            (color, { source }) => Message.ChangedColor({ color, source })
          )
        )
        .children(
          ColorPickerArea(h)(ColorPickerAreaThumb(h)),
          h.div.attr("data-slot", "row").children(
            h.div.attr("data-slot", "color-picker-sliders").children(
              ColorPickerSlider(h).attr("channel", "hue").children(
                ColorPickerSliderThumb(h)
              ),
              ColorPickerSlider(h).attr("channel", "alpha").children(
                ColorPickerSliderThumb(h)
              )
            ),
            ColorPickerSwatch(h)
          ),
          ColorPickerInput(h)(h.input.attr("aria-label", "Color")),
          ColorPickerSwatches(h).attr("aria-label", "Presets").children(
            ...presets.map((preset) =>
              ColorPickerSwatchItem(h).attr("value", preset)
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.color}, last change from ${model.source}`
      )
    )
})
