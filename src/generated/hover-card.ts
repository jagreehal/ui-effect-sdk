// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/hover-card"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const HoverCardOpenSchema = Schema.Boolean

const HoverCardElement = Html.customElement({
  tag: "ui-hover-card",
  properties: {
    open: HoverCardOpenSchema
  },
  events: {
    /** Runs when the card wants to open or close. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "openchange": change(HoverCardOpenSchema),
    /** Runs once the card has finished opening or closing, after any animation. */
    "openchangecomplete": Schema.Unknown,
    /** Runs when the payload the content shows changes: a trigger with another payload opens the card, or takes the open card over, which fires no `openchange`, and so does a controller's `open({ payload })` on the open card. `event.preventDefault()` keeps the previous payload. */
    "payloadchange": change(Schema.Unknown)
  }
})

/**
 * Preview a link on hover or keyboard focus while keeping its normal navigation.
 *
 * @stability experimental
 */
export const HoverCard = Object.assign(HoverCardElement, {
  /**
   * Binds `open` to the Model: `HoverCard(h).pipe(HoverCard.open(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  open: controlled<"open", "openchange", typeof HoverCardOpenSchema.Type>(
    "open",
    "openchange"
  )
})

/**
 * The trigger wraps the user's own link, so it stays one. With `for="card-id"`, it opens that card from anywhere on the page.
 *
 * @stability experimental
 */
export const HoverCardTrigger = Html.customElement({
  tag: "ui-hover-card-trigger"
})

/**
 * Part of `<ui-hover-card>`.
 *
 * @stability experimental
 */
export const HoverCardContent = Html.customElement({
  tag: "ui-hover-card-content"
})

/**
 * Part of `<ui-hover-card>`.
 *
 * @stability experimental
 */
export const HoverCardArrow = Html.customElement({ tag: "ui-hover-card-arrow" })
