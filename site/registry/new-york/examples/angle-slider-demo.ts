import { AngleSlider } from "@/registry/new-york/ui/angle-slider"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const points = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]

const compass = (angle: number) =>
  `${points[Math.round(angle / 45) % 8]} ${angle}°`

const AngleSliderDemoMessage = UiSchema.TaggedEnum({
  TurnedGradient: { angle: Schema.Number },
  TurnedPanels: { heading: Schema.Number }
})

export const AngleSliderDemo = Html.component({
  name: "AngleSliderDemo",
  model: Schema.Struct({
    gradient: Schema.Number,
    heading: Schema.Number,
    note: Schema.String
  }),
  message: AngleSliderDemoMessage
}).make({
  init: () => ({
    gradient: 45,
    heading: 180,
    note: "Solar panels here have to face between east and west, by the south."
  }),
  update: {
    TurnedGradient: ($, { angle }) => $.evolve({ gradient: () => angle }),
    // Refused: panels that face north get no sun.
    TurnedPanels: ($, { heading }) =>
      heading < 90 || heading > 270
        ? $.evolve({
          note: () =>
            `${compass(heading)} gets no sun, so the panels stayed at ${
              compass($.model.heading)
            }.`
        })
        : $.evolve({
          heading: () => heading,
          note: () => `Panels face ${compass(heading)}.`
        })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-6").children(
      h.div.class("flex flex-wrap items-start justify-center gap-10").children(
        h.div.class("flex flex-col items-center gap-3").children(
          h.p.class("text-sm font-medium").children("Gradient"),
          AngleSlider(h, {
            label: "Gradient angle",
            value: model.gradient,
            onChange: (angle) =>
              AngleSliderDemoMessage.TurnedGradient({ angle })
          }),
          h.div
            .class("h-10 w-28 rounded-lg")
            .style({
              backgroundImage:
                `linear-gradient(${model.gradient}deg, #f59e0b, #db2777, #4f46e5)`
            }),
          h.p.class("text-muted-foreground text-sm tabular-nums").children(
            `${model.gradient}°`
          )
        ),
        h.div.class("flex flex-col items-center gap-3").children(
          h.p.class("text-sm font-medium").children("Solar panels"),
          AngleSlider(h, {
            label: "Solar panel heading",
            value: model.heading,
            valueText: compass(model.heading),
            step: 15,
            onChange: (heading) =>
              AngleSliderDemoMessage.TurnedPanels({ heading })
          }),
          h.p.class("text-lg font-medium tabular-nums").children(
            compass(model.heading)
          )
        )
      ),
      h.output.class("text-muted-foreground max-w-sm text-center text-sm")
        .children(model.note)
    )
})
