// Register the elements once, at your app's entry point: import "@ui-sdk/web/rating"
import { Button } from "@/registry/new-york/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/registry/new-york/ui/card"
import { Rating, RatingElement } from "@/registry/new-york/ui/rating"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const AVERAGE = 4.3

const Score = Schema.NullOr(Schema.Finite)

const State = Schema.Literals(["rating", "refused", "sent"])

const note = (score: typeof Score.Type, state: typeof State.Type): string => {
  if (score === null) {
    return state === "refused"
      ? "Pick a star first."
      : "No score yet. Halves count."
  }

  return state === "sent"
    ? `Thanks for the ${score}. A sent score stays.`
    : `${score} of 5.`
}

const RatingDemoMessage = UiSchema.TaggedEnum({
  RatedTour: { score: Score },
  ClickedSend: {}
})

export const RatingDemo = Html.component({
  name: "RatingDemo",
  model: Schema.Struct({
    score: Score,
    state: State
  }),
  message: RatingDemoMessage
}).make({
  init: () => ({ score: null, state: "rating" }),
  update: {
    // Refused: a sent score stays.
    RatedTour: ($, { score }) =>
      $.model.state === "sent"
        ? $.model
        : $.evolve({ score: () => score, state: () => "rating" }),
    // Refused: no score is not the same as a bad one.
    ClickedSend: ($) =>
      $.evolve({ state: () => $.model.score === null ? "refused" : "sent" })
  },
  view: (h, model) =>
    Card(h, { class: "w-full max-w-xs text-center" }).children(
      CardHeader(h, { class: "justify-items-center" }).children(
        CardTitle(h).children("Harbour kayak tour"),
        CardDescription(h, { class: "flex items-center gap-2" }).children(
          Rating(h, { class: "[&_svg]:size-3.5", size: "sm" })
            .attrs({ "read-only": "", "aria-label": "Average" })
            .pipe(RatingElement.value(AVERAGE, () => undefined)),
          `${AVERAGE} from 86 paddlers`
        )
      ),
      CardContent(h, { class: "flex flex-col items-center gap-2" }).children(
        h.p.class("font-medium").attr("id", "rating-demo-label").children(
          "How was yours?"
        ),
        Rating(h).attrs({
          "aria-labelledby": "rating-demo-label",
          step: "0.5",
          "read-only": model.state === "sent" ? "" : undefined
        }).pipe(
          RatingElement.value(
            model.score,
            (score) => RatingDemoMessage.RatedTour({ score })
          )
        ),
        h.output.class("text-muted-foreground text-sm").children(
          note(model.score, model.state)
        )
      ),
      CardFooter(h).children(
        Button(h, { class: "w-full" })
          .disabled(model.state === "sent")
          .on("click", RatingDemoMessage.ClickedSend())
          .children(model.state === "sent" ? "Sent" : "Send")
      )
    )
})
