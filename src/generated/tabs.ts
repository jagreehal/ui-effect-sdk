// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/tabs"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const TabsValueSchema = Schema.NullOr(Schema.String)

const TabsElement = Html.customElement({
  tag: "ui-tabs",
  properties: {
    value: TabsValueSchema
  },
  events: {
    /** Runs when the selection wants to change. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "valuechange": change(TabsValueSchema)
  }
})

/**
 * Switch between related panels with one tab selected at a time.
 *
 * @stability experimental
 */
export const Tabs = Object.assign(TabsElement, {
  /**
   * Binds `value` to the Model: `Tabs(h).pipe(Tabs.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<"value", "valuechange", typeof TabsValueSchema.Type>(
    "value",
    "valuechange"
  )
})

/**
 * Part of `<ui-tabs>`.
 *
 * @stability experimental
 */
export const TabsList = Html.customElement({ tag: "ui-tabs-list" })

/**
 * A wrapper, so the tab stays a real button with its built-in behavior. It has no role, so the tab list still sees its tabs as direct children.
 *
 * @stability experimental
 */
export const TabsTab = Html.customElement({ tag: "ui-tabs-tab" })

/**
 * An icon inside a tab's button. Screen readers skip it.
 *
 * @stability experimental
 */
export const TabsTabIcon = Html.customElement({ tag: "ui-tabs-tab-icon" })

/**
 * Part of `<ui-tabs>`.
 *
 * @stability experimental
 */
export const TabsIndicator = Html.customElement({ tag: "ui-tabs-indicator" })

/**
 * Part of `<ui-tabs>`.
 *
 * @stability experimental
 */
export const TabsPanel = Html.customElement({ tag: "ui-tabs-panel" })
