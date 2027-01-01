// Register the elements once, at your app's entry point: import "@ui-sdk/web/stepper"
import { WavesIcon } from "@/registry/new-york/lib/icons"
import { BackpackIcon, SailboatIcon } from "@/registry/new-york/lib/more-icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  Stepper,
  Steps,
  StepsContent,
  StepsItem,
  StepsList,
  StepsNext,
  StepsPrevious
} from "@/registry/new-york/ui/steps"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const crossings = ["08:15", "11:40", "17:05"]

const tour = [
  { value: "pack", title: "Pack", text: "A jumper, a flask and a towel." },
  { value: "sail", title: "Sail", text: "Forty minutes, on deck if it's dry." },
  { value: "swim", title: "Swim", text: "The bay is shallow until noon." }
]

const StepsDemoMessage = UiSchema.TaggedEnum({
  ChoseStep: { step: Schema.NullOr(Schema.String) },
  ChoseCrossing: { crossing: Schema.String },
  ClickedMore: {},
  ClickedFewer: {},
  ClickedBook: {},
  ClickedAgain: {},
  ChoseTourStep: { step: Schema.NullOr(Schema.String) }
})

export const StepsDemo = Html.component({
  name: "StepsDemo",
  model: Schema.Struct({
    step: Schema.String,
    crossing: Schema.NullOr(Schema.String),
    people: Schema.Number,
    booking: Schema.Literals(["open", "booked"]),
    note: Schema.String,
    tour: Schema.String
  }),
  message: StepsDemoMessage
}).make({
  init: () => ({
    step: "crossing",
    crossing: null,
    people: 2,
    booking: "open" as const,
    note: "Pick a crossing to go on.",
    tour: "sail"
  }),
  update: {
    ChoseStep: ($, { step }) => {
      // Refused: a finished booking stays as it is.
      if (step === null || $.model.booking === "booked") {
        return $.model
      }

      // Refused: nobody can go on without a crossing.
      if (step !== "crossing" && $.model.crossing === null) {
        return $.evolve({ note: () => "First pick a crossing." })
      }

      return $.evolve({ step: () => step, note: () => "" })
    },
    ChoseCrossing: ($, { crossing }) =>
      $.evolve({
        crossing: () => crossing,
        note: () => `The ${crossing} boat has room.`
      }),
    ClickedMore: ($) =>
      $.model.people === 6
        ? $.evolve({ note: () => "Six people at most in one booking." })
        : $.evolve({ people: (people) => people + 1, note: () => "" }),
    ClickedFewer: ($) =>
      $.model.people === 1
        ? $.evolve({ note: () => "Someone has to go." })
        : $.evolve({ people: (people) => people - 1, note: () => "" }),
    ClickedBook: ($) =>
      $.evolve({ booking: () => "booked" as const, note: () => "" }),
    ClickedAgain: ($) =>
      $.evolve({
        step: () => "crossing",
        crossing: () => null,
        booking: () => "open" as const,
        note: () => "Pick a crossing to go on."
      }),
    ChoseTourStep: ($, { step }) =>
      step === null ? $.model : $.evolve({ tour: () => step })
  },
  view: (h, model) => {
    const booked = model.booking === "booked"

    const forward = model.step === "pay"
      ? Button(h)
        .key("book")
        .on("click", StepsDemoMessage.ClickedBook())
        .children(`Pay $${model.people * 14}`)
      : StepsNext(h).key("next")

    return h.div.class("flex w-full max-w-md flex-col gap-10").children(
      Steps(h)
        .attr("aria-label", "Book a ferry")
        .pipe(
          Stepper.value(
            model.step,
            (step) => StepsDemoMessage.ChoseStep({ step })
          )
        )
        .children(
          StepsList(h).children(
            StepsItem(h, { value: "crossing", number: 1, title: "Crossing" }),
            StepsItem(h, { value: "people", number: 2, title: "People" }),
            StepsItem(h, {
              value: "pay",
              number: 3,
              title: "Pay",
              completed: booked,
              last: true
            })
          ),
          StepsContent(h, { value: "crossing" }).children(
            h.div
              .class("flex flex-wrap gap-2")
              .attrs({ role: "group", "aria-label": "Crossings" })
              .children(
                crossings.map((crossing) =>
                  Button(h, {
                    variant: model.crossing === crossing
                      ? "default"
                      : "outline"
                  })
                    .key(crossing)
                    .attr(
                      "aria-pressed",
                      model.crossing === crossing ? "true" : "false"
                    )
                    .on("click", StepsDemoMessage.ChoseCrossing({ crossing }))
                    .children(crossing)
                )
              )
          ),
          StepsContent(h, { value: "people" }).children(
            h.div.class("flex items-center gap-3").children(
              Button(h, { variant: "outline", size: "icon" })
                .attr("aria-label", "One person fewer")
                .on("click", StepsDemoMessage.ClickedFewer())
                .children("−"),
              h.span.class("min-w-16 text-center tabular-nums").children(
                model.people === 1 ? "1 person" : `${model.people} people`
              ),
              Button(h, { variant: "outline", size: "icon" })
                .attr("aria-label", "One person more")
                .on("click", StepsDemoMessage.ClickedMore())
                .children("+")
            )
          ),
          StepsContent(h, { value: "pay" }).children(
            booked
              ? `Booked. See you at the pier before ${model.crossing ?? ""}.`
              : `${model.people} × $14 for the ${model.crossing ?? ""} boat.`
          ),
          h.div.class("flex items-center gap-2").children(
            h.output.class("text-muted-foreground me-auto text-sm").children(
              model.note
            ),
            booked
              ? Button(h, { variant: "outline" })
                .key("again")
                .on("click", StepsDemoMessage.ClickedAgain())
                .children("Book another")
              : StepsPrevious(h).key("back"),
            booked
              ? null
              : forward
          )
        ),
      Steps(h)
        .attrs({ "aria-label": "Your day", orientation: "vertical" })
        .pipe(
          Stepper.value(
            model.tour,
            (step) => StepsDemoMessage.ChoseTourStep({ step })
          )
        )
        .children(
          StepsList(h).children(
            tour.map(({ title, value }, index) =>
              StepsItem(h, {
                value,
                title,
                number: index + 1,
                icon: [BackpackIcon, SailboatIcon, WavesIcon][index],
                last: index === tour.length - 1
              }).key(value)
            )
          ),
          tour.map(({ text, value }) =>
            StepsContent(h, {
              value,
              current: model.tour === value,
              class: "border-0 px-0 py-1.5"
            }).key(value)
              .children(text)
          )
        )
    )
  }
})
