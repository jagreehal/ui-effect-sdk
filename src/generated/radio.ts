// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/radio"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const RadioGroupValueSchema = Schema.NullOr(Schema.String)

const RadioGroupElement = Html.customElement({
  tag: "ui-radio-group",
  properties: {
    value: RadioGroupValueSchema
  },
  events: {
    /** Runs when a user or a form reset wants to change the value. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "valuechange": change(RadioGroupValueSchema)
  }
})

/**
 * <ui-radio-group> takes part in forms like native radios that share a name, with no hidden inputs. Each item is a radio, and labels work like they do for native ones.
 *
 * @stability experimental
 */
export const RadioGroup = Object.assign(RadioGroupElement, {
  /**
   * Binds `value` to the Model: `RadioGroup(h).pipe(RadioGroup.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<"value", "valuechange", typeof RadioGroupValueSchema.Type>(
    "value",
    "valuechange"
  )
})

/**
 * Choose one option, move the selection with arrow keys, and submit it with a form.
 *
 * @stability experimental
 */
export const Radio = Html.customElement({ tag: "ui-radio" })

/**
 * Part of `<ui-radio-group>`.
 *
 * @stability experimental
 */
export const RadioIndicator = Html.customElement({ tag: "ui-radio-indicator" })
