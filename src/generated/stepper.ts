// Generated from @ui-sdk/web@0.1.0-beta.26 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/stepper"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const StepperValueSchema = Schema.NullOr(Schema.String)

const StepperElement = Html.customElement({
  tag: "ui-stepper",
  properties: {
    value: StepperValueSchema
  },
  events: {
    /** Runs when the current step wants to change. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "valuechange": change(StepperValueSchema)
  }
})

/**
 * Lead people through a task in steps, like a checkout or an onboarding, with each step a button and the arrow keys between them.
 *
 * @stability experimental
 */
export const Stepper = Object.assign(StepperElement, {
  /**
   * Binds `value` to the Model: `Stepper(h).pipe(Stepper.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<"value", "valuechange", typeof StepperValueSchema.Type>(
    "value",
    "valuechange"
  )
})

/**
 * Part of `<ui-stepper>`.
 *
 * @stability experimental
 */
export const StepperList = Html.customElement({ tag: "ui-stepper-list" })

/**
 * Part of `<ui-stepper>`.
 *
 * @stability experimental
 */
export const StepperItem = Html.customElement({ tag: "ui-stepper-item" })

/**
 * Part of `<ui-stepper>`.
 *
 * @stability experimental
 */
export const StepperTrigger = Html.customElement({ tag: "ui-stepper-trigger" })

/**
 * Part of `<ui-stepper>`.
 *
 * @stability experimental
 */
export const StepperIndicator = Html.customElement({
  tag: "ui-stepper-indicator"
})

/**
 * Part of `<ui-stepper>`.
 *
 * @stability experimental
 */
export const StepperSeparator = Html.customElement({
  tag: "ui-stepper-separator"
})

/**
 * Part of `<ui-stepper>`.
 *
 * @stability experimental
 */
export const StepperTitle = Html.customElement({ tag: "ui-stepper-title" })

/**
 * Part of `<ui-stepper>`.
 *
 * @stability experimental
 */
export const StepperDescription = Html.customElement({
  tag: "ui-stepper-description"
})

/**
 * Part of `<ui-stepper>`.
 *
 * @stability experimental
 */
export const StepperPanel = Html.customElement({ tag: "ui-stepper-panel" })

/**
 * Part of `<ui-stepper>`.
 *
 * @stability experimental
 */
export const StepperPrevious = Html.customElement({
  tag: "ui-stepper-previous"
})

/**
 * Part of `<ui-stepper>`.
 *
 * @stability experimental
 */
export const StepperNext = Html.customElement({ tag: "ui-stepper-next" })
