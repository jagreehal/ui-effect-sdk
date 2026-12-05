// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/number-input"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const NumberInputValueSchema = Schema.NullOr(Schema.Finite)

const NumberInputElement = Html.customElement({
  tag: "ui-number-input",
  properties: {
    value: NumberInputValueSchema
  },
  events: {
    /** Runs when the value changes: as a typed number becomes valid, and on every step. `event.preventDefault()` stops it. */
    "valuechange": change(NumberInputValueSchema),
    /** Runs once an interaction that changed the value ends: typing is committed, a key or a button is released, or a scrub ends. For saving. */
    "valuecommit": change(Schema.NullOr(Schema.Finite))
  }
})

/**
 * Enter numbers, step through values, and format them for a locale.
 *
 * @stability experimental
 */
export const NumberInput = Object.assign(NumberInputElement, {
  /**
   * Binds `value` to the Model: `NumberInput(h).pipe(NumberInput.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<"value", "valuechange", typeof NumberInputValueSchema.Type>(
    "value",
    "valuechange"
  )
})

/**
 * Part of `<ui-number-input>`.
 *
 * @stability experimental
 */
export const NumberInputGroup = Html.customElement({
  tag: "ui-number-input-group"
})

/**
 * These wrap your own <input> and <button>s, so they keep their native behavior. `disabled` on a step button's element or on its <button> disables it.
 *
 * @stability experimental
 */
export const NumberInputControl = Html.customElement({
  tag: "ui-number-input-control"
})

/**
 * Part of `<ui-number-input>`.
 *
 * @stability experimental
 */
export const NumberInputIncrement = Html.customElement({
  tag: "ui-number-input-increment"
})

/**
 * Part of `<ui-number-input>`.
 *
 * @stability experimental
 */
export const NumberInputDecrement = Html.customElement({
  tag: "ui-number-input-decrement"
})

/**
 * Any number of scrub areas, anywhere inside, or anywhere on the page with `for="<number input id>"`, like an icon in a toolbar.
 *
 * @stability experimental
 */
export const NumberInputScrubArea = Html.customElement({
  tag: "ui-number-input-scrub-area"
})

/**
 * Part of `<ui-number-input>`.
 *
 * @stability experimental
 */
export const NumberInputScrubAreaCursor = Html.customElement({
  tag: "ui-number-input-scrub-area-cursor"
})
