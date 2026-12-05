// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/toggle"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const TogglePressedSchema = Schema.Boolean

const ToggleElement = Html.customElement({
  tag: "ui-toggle",
  properties: {
    pressed: TogglePressedSchema
  },
  events: {
    /** Runs when a press wants to change it. `event.detail.reason` says why, and `event.preventDefault()` stops it. Inside a group, it runs before the group's `valuechange`, and canceling it cancels the group's change too. */
    "pressedchange": change(TogglePressedSchema)
  }
})

/**
 * Keep a button pressed, or group toggles with a shared value and arrow-key navigation.
 *
 * @stability experimental
 */
export const Toggle = Object.assign(ToggleElement, {
  /**
   * Binds `pressed` to the Model: `Toggle(h).pipe(Toggle.pressed(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  pressed: controlled<
    "pressed",
    "pressedchange",
    typeof TogglePressedSchema.Type
  >("pressed", "pressedchange")
})

/**
 * An icon inside the toggle's button. Screen readers skip it.
 *
 * @stability experimental
 */
export const ToggleIcon = Html.customElement({ tag: "ui-toggle-icon" })

const ToggleGroupValueSchema = Schema.Array(Schema.String)

const ToggleGroupElement = Html.customElement({
  tag: "ui-toggle-group",
  properties: {
    value: ToggleGroupValueSchema
  },
  events: {
    /** Runs when a toggle wants to be pressed or unpressed. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "valuechange": change(ToggleGroupValueSchema)
  }
})

/**
 * <ui-toggle-group> holds toggles that share one value, with one tab stop and arrow keys between them. `value` and `default-value` take comma-separated values.
 *
 * @stability experimental
 */
export const ToggleGroup = Object.assign(ToggleGroupElement, {
  /**
   * Binds `value` to the Model: `ToggleGroup(h).pipe(ToggleGroup.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<"value", "valuechange", typeof ToggleGroupValueSchema.Type>(
    "value",
    "valuechange"
  )
})
