// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/color-picker"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const ColorPickerValueSchema = Schema.String

const ColorPickerElement = Html.customElement({
  tag: "ui-color-picker",
  properties: {
    value: ColorPickerValueSchema
  },
  events: {
    /** Runs while the value changes: on every step of a drag or a key. `event.detail.color` is the color, and `event.preventDefault()` stops it. */
    "valuechange": change(ColorPickerValueSchema),
    /** Runs once an interaction that changed the value ends: the pointer lifts, a key is pressed, a swatch is picked. For saving. */
    "valuecommit": change(Schema.String)
  }
})

/**
 * Choose a color by dragging across an area and along sliders, typing any CSS color, or picking a preset.
 *
 * @stability experimental
 */
export const ColorPicker = Object.assign(ColorPickerElement, {
  /**
   * Binds `value` to the Model: `ColorPicker(h).pipe(ColorPicker.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<"value", "valuechange", typeof ColorPickerValueSchema.Type>(
    "value",
    "valuechange"
  )
})

/**
 * Part of `<ui-color-picker>`.
 *
 * @stability experimental
 */
export const ColorPickerArea = Html.customElement({
  tag: "ui-color-picker-area"
})

/**
 * Part of `<ui-color-picker>`.
 *
 * @stability experimental
 */
export const ColorPickerAreaThumb = Html.customElement({
  tag: "ui-color-picker-area-thumb"
})

/**
 * Part of `<ui-color-picker>`.
 *
 * @stability experimental
 */
export const ColorPickerAreaCanvas = Html.customElement({
  tag: "ui-color-picker-area-canvas"
})

/**
 * Part of `<ui-color-picker>`.
 *
 * @stability experimental
 */
export const ColorPickerSlider = Html.customElement({
  tag: "ui-color-picker-slider"
})

/**
 * Part of `<ui-color-picker>`.
 *
 * @stability experimental
 */
export const ColorPickerSliderThumb = Html.customElement({
  tag: "ui-color-picker-slider-thumb"
})

/**
 * Part of `<ui-color-picker>`.
 *
 * @stability experimental
 */
export const ColorPickerInput = Html.customElement({
  tag: "ui-color-picker-input"
})

/**
 * Part of `<ui-color-picker>`.
 *
 * @stability experimental
 */
export const ColorPickerChannelInput = Html.customElement({
  tag: "ui-color-picker-channel-input"
})

/**
 * Part of `<ui-color-picker>`.
 *
 * @stability experimental
 */
export const ColorPickerSwatch = Html.customElement({
  tag: "ui-color-picker-swatch"
})

/**
 * Part of `<ui-color-picker>`.
 *
 * @stability experimental
 */
export const ColorPickerEyeDropper = Html.customElement({
  tag: "ui-color-picker-eye-dropper"
})

/**
 * Part of `<ui-color-picker>`.
 *
 * @stability experimental
 */
export const ColorPickerSwatches = Html.customElement({
  tag: "ui-color-picker-swatches"
})

/**
 * Part of `<ui-color-picker>`.
 *
 * @stability experimental
 */
export const ColorPickerSwatchItem = Html.customElement({
  tag: "ui-color-picker-swatch-item"
})
