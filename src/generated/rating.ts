// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/rating"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const RatingValueSchema = Schema.NullOr(Schema.Finite)

const RatingElement = Html.customElement({
  tag: "ui-rating",
  properties: {
    value: RatingValueSchema
  },
  events: {
    /** Runs when a user or a form reset wants to change the score. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "valuechange": change(RatingValueSchema)
  }
})

/**
 * Pick a score from a row of stars, whole or half, with a preview as the pointer moves over them.
 *
 * @stability experimental
 */
export const Rating = Object.assign(RatingElement, {
  /**
   * Binds `value` to the Model: `Rating(h).pipe(Rating.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<"value", "valuechange", typeof RatingValueSchema.Type>(
    "value",
    "valuechange"
  )
})

/**
 * A star isn't a choice, its radios are: like core, it's keyed by nothing, so an agent doesn't offer the stars as items.
 *
 * @stability experimental
 */
export const RatingItem = Html.customElement({ tag: "ui-rating-item" })

/**
 * Part of `<ui-rating>`.
 *
 * @stability experimental
 */
export const RatingRadio = Html.customElement({ tag: "ui-rating-radio" })
