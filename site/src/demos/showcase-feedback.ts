import { Icon } from "#site/lib/icon"
import { StarIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldLabel } from "ui-effect-sdk/field"
import { Rating, RatingItem } from "ui-effect-sdk/rating"
import { Textarea } from "ui-effect-sdk/textarea"

export const entries = ["rating", "textarea", "field"]

const Message = UiSchema.TaggedEnum({
  Rated: { score: Schema.NullOr(Schema.Number) },
  WroteNote: { note: Schema.String },
  ClickedSend: {}
})

export const Demo = Html.component({
  name: "ShowcaseFeedback",
  model: Schema.Struct({
    score: Schema.NullOr(Schema.Number),
    note: Schema.String,
    status: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ score: null, note: "", status: "Not sent yet" }),
  update: {
    Rated: ($, { score }) => $.evolve({ score: () => score }),
    WroteNote: ($, { note }) =>
      note.length > 140 ? $.model : $.evolve({ note: () => note }),
    // Refused without a rating.
    ClickedSend: ($) =>
      $.evolve({
        status: () =>
          $.model.score === null
            ? "Refused: pick a rating first"
            : `Sent: ${$.model.score} of 5`
      })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").class("w-full").children(
      h.div.class("flex flex-col gap-1").children(
        h.h3.class("text-base font-semibold").children("Rate this release"),
        h.p.class("text-muted-foreground text-sm").children(
          "Your update won't send feedback without a rating."
        )
      ),
      // The stars are rendered here: ui-rating reuses the items it finds.
      Rating(h)
        .attr("aria-label", "Rate this release")
        .pipe(Rating.value(model.score, (score) => Message.Rated({ score })))
        .children(
          ...[1, 2, 3, 4, 5].map((index) =>
            RatingItem(h).key(String(index)).children(Icon(h, StarIcon))
          )
        ),
      Field(h)(
        FieldLabel(h)("What changed for you?"),
        Textarea.text(h, {
          input: h.textarea.attr("placeholder", "The new date picker..."),
          value: model.note,
          onChange: (note) => Message.WroteNote({ note })
        })
      ),
      h.div.attr("data-slot", "row").children(
        h.button.attr("type", "button").on("click", Message.ClickedSend())
          .children("Send feedback"),
        h.output.attr("data-slot", "output").children(model.status)
      )
    )
})
