// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/slider"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const SliderValueSchema = Schema.Union([
  Schema.Finite,
  Schema.Array(Schema.Finite)
])

const SliderElement = Html.customElement({
  tag: "ui-slider",
  properties: {
    value: SliderValueSchema
  },
  events: {
    /** Runs while the value changes: on every step of a drag or a key. `event.detail.thumb` says which thumb moved, and `event.preventDefault()` stops it. */
    "valuechange": change(SliderValueSchema),
    /** Runs once an interaction that changed the value ends: the pointer lifts, the key comes up, or a screen reader adjusts it. For saving. */
    "valuecommit": change(
      Schema.Union([Schema.Finite, Schema.Array(Schema.Finite)])
    )
  }
})

/**
 * Adjust a number or a range with draggable thumbs and keyboard controls.
 *
 * @stability experimental
 */
export const Slider = Object.assign(SliderElement, {
  /**
   * Binds `value` to the Model: `Slider(h).pipe(Slider.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<"value", "valuechange", typeof SliderValueSchema.Type>(
    "value",
    "valuechange"
  )
})

/**
 * Part of `<ui-slider>`.
 *
 * @stability experimental
 */
export const SliderControl = Html.customElement({ tag: "ui-slider-control" })

/**
 * Part of `<ui-slider>`.
 *
 * @stability experimental
 */
export const SliderTrack = Html.customElement({ tag: "ui-slider-track" })

/**
 * Part of `<ui-slider>`.
 *
 * @stability experimental
 */
export const SliderIndicator = Html.customElement({
  tag: "ui-slider-indicator"
})

/**
 * Part of `<ui-slider>`.
 *
 * @stability experimental
 */
export const SliderThumb = Html.customElement({ tag: "ui-slider-thumb" })

/**
 * Part of `<ui-slider>`.
 *
 * @stability experimental
 */
export const SliderThumbInput = Html.customElement({
  tag: "ui-slider-thumb-input"
})

/**
 * Part of `<ui-slider>`.
 *
 * @stability experimental
 */
export const SliderValue = Html.customElement({ tag: "ui-slider-value" })
