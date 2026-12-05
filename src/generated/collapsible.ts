// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/collapsible"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const CollapsibleOpenSchema = Schema.Boolean

const CollapsibleElement = Html.customElement({
  tag: "ui-collapsible",
  properties: {
    open: CollapsibleOpenSchema
  },
  events: {
    /** Runs when the panel wants to open or close. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "openchange": change(CollapsibleOpenSchema),
    /** Runs once the panel has finished opening or closing, after any animation. */
    "openchangecomplete": Schema.Unknown
  }
})

/**
 * Show and hide a panel, preserve its contents, and animate its height.
 *
 * @stability experimental
 */
export const Collapsible = Object.assign(CollapsibleElement, {
  /**
   * Binds `open` to the Model: `Collapsible(h).pipe(Collapsible.open(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  open: controlled<"open", "openchange", typeof CollapsibleOpenSchema.Type>(
    "open",
    "openchange"
  )
})

/**
 * A wrapper, so the trigger stays a real button with its built-in behavior.
 *
 * @stability experimental
 */
export const CollapsibleTrigger = Html.customElement({
  tag: "ui-collapsible-trigger"
})

/**
 * Part of `<ui-collapsible>`.
 *
 * @stability experimental
 */
export const CollapsiblePanel = Html.customElement({
  tag: "ui-collapsible-panel"
})
