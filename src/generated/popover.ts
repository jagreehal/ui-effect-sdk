// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/popover"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const PopoverOpenSchema = Schema.Boolean

const PopoverElement = Html.customElement({
  tag: "ui-popover",
  properties: {
    open: PopoverOpenSchema
  },
  events: {
    /** Runs when the popover wants to open or close. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "openchange": change(PopoverOpenSchema),
    /** Runs once the popover has finished opening or closing, after any animation. */
    "openchangecomplete": Schema.Unknown,
    /** Runs when the payload the content shows changes: a trigger with another payload opens the popover, or takes the open popover over, which fires no `openchange`, and so does a controller's `open({ payload })` on the open popover. `event.preventDefault()` keeps the previous payload. */
    "payloadchange": change(Schema.Unknown),
    /** Runs when `dismissible` refused a dismissal made on purpose: Escape, an outside press, back or a swipe. Focus or the window leaving is refused without it. Ask "Discard changes?" here. */
    "dismissattempt": Schema.Unknown
  }
})

/**
 * Edit or explore something beside its trigger.
 *
 * @stability experimental
 */
export const Popover = Object.assign(PopoverElement, {
  /**
   * Binds `open` to the Model: `Popover(h).pipe(Popover.open(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  open: controlled<"open", "openchange", typeof PopoverOpenSchema.Type>(
    "open",
    "openchange"
  )
})

/**
 * With `for="popover-id"`, it opens that popover from anywhere on the page.
 *
 * @stability experimental
 */
export const PopoverTrigger = Html.customElement({ tag: "ui-popover-trigger" })

/**
 * Part of `<ui-popover>`.
 *
 * @stability experimental
 */
export const PopoverClose = Html.customElement({ tag: "ui-popover-close" })

/**
 * Shows the shortcut of the trigger it's in, or its own `shortcut`, when it has no text of its own.
 *
 * @stability experimental
 */
export const PopoverShortcut = Html.customElement({
  tag: "ui-popover-shortcut"
})

/**
 * Part of `<ui-popover>`.
 *
 * @stability experimental
 */
export const PopoverContent = Html.customElement({ tag: "ui-popover-content" })

/**
 * Part of `<ui-popover>`.
 *
 * @stability experimental
 */
export const PopoverTitle = Html.customElement({ tag: "ui-popover-title" })

/**
 * Part of `<ui-popover>`.
 *
 * @stability experimental
 */
export const PopoverDescription = Html.customElement({
  tag: "ui-popover-description"
})

/**
 * Part of `<ui-popover>`.
 *
 * @stability experimental
 */
export const PopoverArrow = Html.customElement({ tag: "ui-popover-arrow" })
