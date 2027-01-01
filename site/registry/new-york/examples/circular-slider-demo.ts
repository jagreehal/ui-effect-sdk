import { CircularSlider } from "@/registry/new-york/ui/circular-slider"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const LIMIT = 80

// The knob gives 0 to 359, so 100% is its last degree.
const percentOf = (angle: number) => Math.round(angle / 3.59)

const temperatureOf = (angle: number) => 16 + angle / 30

const CircularSliderDemoMessage = UiSchema.TaggedEnum({
  TurnedVolume: { angle: Schema.Number },
  TurnedHeating: { angle: Schema.Number }
})

export const CircularSliderDemo = Html.component({
  name: "CircularSliderDemo",
  model: Schema.Struct({
    volume: Schema.Number,
    heating: Schema.Number,
    note: Schema.String
  }),
  message: CircularSliderDemoMessage
}).make({
  init: () => ({
    volume: 126,
    heating: 120,
    note: `The volume stops at ${LIMIT}% to protect your hearing.`
  }),
  update: {
    // Refused past the limit, so a drag can't jump over the top from 0 either.
    TurnedVolume: ($, { angle }) =>
      percentOf(angle) > LIMIT
        ? $.evolve({
          note: () =>
            `${
              percentOf(angle)
            }% is over the ${LIMIT}% limit, so the volume stayed at ${
              percentOf($.model.volume)
            }%.`
        })
        : $.evolve({
          volume: () => angle,
          note: () => `Volume is ${percentOf(angle)}%.`
        }),
    TurnedHeating: ($, { angle }) =>
      $.evolve({
        heating: () => angle,
        note: () => `Heating is set to ${temperatureOf(angle)} °C.`
      })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-6").children(
      h.div.class("flex flex-wrap items-center justify-center gap-10").children(
        h.div.class("flex flex-col items-center gap-3").children(
          CircularSlider(h, {
            label: "Volume",
            value: model.volume,
            valueText: `${percentOf(model.volume)}%`,
            center: `${percentOf(model.volume)}%`,
            onChange: (angle) =>
              CircularSliderDemoMessage.TurnedVolume({ angle })
          }),
          h.p.class("text-sm font-medium").children("Volume")
        ),
        h.div.class("flex flex-col items-center gap-3").children(
          CircularSlider(h, {
            label: "Heating",
            value: model.heating,
            valueText: `${temperatureOf(model.heating)} °C`,
            center: `${temperatureOf(model.heating)}°`,
            step: 30,
            thickness: 10,
            markers: [0, 60, 120, 180, 240, 300],
            class: "size-40 text-2xl",
            onChange: (angle) =>
              CircularSliderDemoMessage.TurnedHeating({ angle })
          }),
          h.p.class("text-sm font-medium").children("Heating")
        )
      ),
      h.output.class("text-muted-foreground max-w-sm text-center text-sm")
        .children(model.note)
    )
})
