// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/tooltip"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const TooltipOpenSchema = Schema.Boolean

const TooltipElement = Html.customElement({
  tag: "ui-tooltip",
  properties: {
    open: TooltipOpenSchema
  },
  events: {
    /** Runs when the tooltip wants to open or close. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "openchange": change(TooltipOpenSchema),
    /** Runs once the tooltip has finished opening or closing, after any animation. */
    "openchangecomplete": Schema.Unknown,
    /** Runs when the payload the content shows changes: a trigger with another payload opens the tooltip, or takes the open tooltip over, which fires no `openchange`, and so does a controller's `open({ payload })` on the open tooltip. `event.preventDefault()` keeps the previous payload. */
    "payloadchange": change(Schema.Unknown)
  }
})

/**
 * Name a control or add a short hint on hover and keyboard focus.
 *
 * @stability experimental
 */
export const Tooltip = Object.assign(TooltipElement, {
  /**
   * Binds `open` to the Model: `Tooltip(h).pipe(Tooltip.open(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  open: controlled<"open", "openchange", typeof TooltipOpenSchema.Type>(
    "open",
    "openchange"
  )
})

/**
 * The trigger wraps the user's own button or link, so it stays one. Inside another component's trigger, like <ui-menu-trigger>, it's the button deepest in. With `for="tooltip-id"`, it shows that tooltip from anywhere on the page.
 *
 * @stability experimental
 */
export const TooltipTrigger = Html.customElement({ tag: "ui-tooltip-trigger" })

/**
 * Part of `<ui-tooltip>`.
 *
 * @stability experimental
 */
export const TooltipContent = Html.customElement({ tag: "ui-tooltip-content" })

/**
 * Part of `<ui-tooltip>`.
 *
 * @stability experimental
 */
export const TooltipArrow = Html.customElement({ tag: "ui-tooltip-arrow" })

/**
 * Shows the tooltip's shortcut, or its own `shortcut`, when it has no text of its own.
 *
 * @stability experimental
 */
export const TooltipShortcut = Html.customElement({
  tag: "ui-tooltip-shortcut"
})
