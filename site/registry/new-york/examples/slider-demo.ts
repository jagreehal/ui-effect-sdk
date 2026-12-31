// Register the elements once, at your app's entry point: import "@ui-sdk/web/slider"
import {
  Slider,
  SliderBar,
  SliderRoot,
  SliderValue
} from "@/registry/new-york/ui/slider"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const GAP = 20

const Prices = Schema.Array(Schema.Number)

const SliderDemoMessage = UiSchema.TaggedEnum({
  ChangedVolume: { volume: Schema.Number },
  ChangedPrices: { prices: Prices },
  ChangedBass: { bass: Schema.Number }
})

export const SliderDemo = Html.component({
  name: "SliderDemo",
  model: Schema.Struct({
    volume: Schema.Number,
    prices: Prices,
    bass: Schema.Number,
    note: Schema.String
  }),
  message: SliderDemoMessage
}).make({
  init: () => ({
    volume: 75,
    prices: [30, 80],
    bass: 40,
    note: `A price range spans at least £${GAP}.`
  }),
  update: {
    ChangedVolume: ($, { volume }) =>
      $.evolve({ volume: () => volume, note: () => `Volume is ${volume}.` }),
    // Refused: a narrower range would find nothing.
    ChangedPrices: ($, { prices }) => {
      const [low = 0, high = 0] = prices

      return high - low < GAP
        ? $.evolve({
          note: () =>
            `£${low} to £${high} is narrower than £${GAP}, so the range was kept.`
        })
        : $.evolve({
          prices: () => prices,
          note: () => `Showing £${low} to £${high}.`
        })
    },
    ChangedBass: ($, { bass }) =>
      $.evolve({ bass: () => bass, note: () => `Bass is ${bass}.` })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-md flex-col gap-6").children(
      h.div.class("flex items-stretch gap-10").children(
        h.div.class("flex min-w-0 flex-1 flex-col justify-center gap-8")
          .children(
            SliderRoot(h)
              .attr("aria-label", "Volume")
              .pipe(
                Slider.value.as(
                  Schema.Number,
                  model.volume,
                  (volume) => SliderDemoMessage.ChangedVolume({ volume })
                )
              )
              .children(
                h.div.class("flex justify-between text-sm font-medium")
                  .children("Volume", SliderValue(h)),
                SliderBar(h, { labels: ["Volume"] })
              ),
            SliderRoot(h)
              .attrs({ "aria-label": "Price", max: "200", step: "5" })
              .pipe(
                Slider.value.as(
                  Prices,
                  model.prices,
                  (prices) => SliderDemoMessage.ChangedPrices({ prices })
                )
              )
              .children(
                h.div.class("flex justify-between text-sm font-medium")
                  .children("Price", SliderValue(h)),
                SliderBar(h, { labels: ["Lowest price", "Highest price"] })
              )
          ),
        SliderRoot(h, { class: "h-40" })
          .attrs({ "aria-label": "Bass", orientation: "vertical" })
          .pipe(
            Slider.value.as(
              Schema.Number,
              model.bass,
              (bass) => SliderDemoMessage.ChangedBass({ bass })
            )
          )
          .children(
            SliderBar(h, { labels: ["Bass"] }),
            h.span.class("text-sm font-medium").children("Bass")
          )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
