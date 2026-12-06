// Register the elements once, at your app's entry point: import "@ui-sdk/web/color-picker"
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerInput,
  ColorPickerRoot,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem
} from "@/registry/new-york/ui/color-picker"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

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

const ColorPickerDemoMessage = UiSchema.TaggedEnum({
  ChangedColor: { color: Schema.String }
})

export const ColorPickerDemo = Html.component({
  name: "ColorPickerDemo",
  model: Schema.Struct({ color: Schema.String }),
  message: ColorPickerDemoMessage
}).make({
  init: () => ({ color: "#0ea5e9" }),
  update: {
    ChangedColor: ($, { color }) => $.evolve({ color: () => color })
  },
  view: (h, model) =>
    ColorPickerRoot(h)
      .attrs({ "aria-label": "Brand color", format: "hex" })
      .pipe(
        ColorPicker.value(
          model.color,
          (color) => ColorPickerDemoMessage.ChangedColor({ color })
        )
      )
      .children(
        ColorPickerArea(h).children(ColorPickerAreaThumb(h)),
        h.div.class("flex items-center gap-3").children(
          h.div.class("flex flex-1 flex-col gap-3").children(
            ColorPickerSlider(h).attr("channel", "hue").children(
              ColorPickerSliderThumb(h)
            ),
            ColorPickerSlider(h).attr("channel", "alpha").children(
              ColorPickerSliderThumb(h)
            )
          ),
          ColorPickerSwatch(h)
        ),
        ColorPickerInput(h),
        ColorPickerSwatches(h)
          .attr("aria-label", "Presets")
          .children(
            ...presets.map((preset) =>
              ColorPickerSwatchItem(h).key(preset).attr("value", preset)
            )
          )
      )
})
