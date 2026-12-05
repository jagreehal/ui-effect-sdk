import { Icon } from "#site/lib/icon"
import { StarIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Rating, RatingItem } from "ui-effect-sdk/rating"

export const entries = ["rating"]

const Message = UiSchema.TaggedEnum({
  RatedOrder: { score: Schema.NullOr(Schema.Number), source: Schema.String },
  ClearedRating: {}
})

export const Demo = Html.component({
  name: "RatingDemo",
  model: Schema.Struct({
    score: Schema.NullOr(Schema.Number),
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ score: 4, source: "none yet" }),
  update: {
    RatedOrder: ($, { score, source }) =>
      $.evolve({ score: () => score, source: () => source }),
    ClearedRating: ($) =>
      $.evolve({ score: () => null, source: () => "clear button" })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", Message.ClearedRating())
          .children("Clear rating")
      ),
      // The stars are rendered here instead of from a <template>: ui-rating
      // reuses the items it finds and adds its radios inside them.
      Rating(h)
        .attr("aria-label", "Rate your order")
        .pipe(
          Rating.value(
            model.score,
            (score, { source }) => Message.RatedOrder({ score, source })
          )
        )
        .children(
          ...[1, 2, 3, 4, 5].map((index) =>
            RatingItem(h).key(String(index)).children(Icon(h, StarIcon))
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${
          model.score === null ? "no rating" : `${model.score} of 5`
        }, last change from ${model.source}`
      )
    )
})
