import { Button } from "@/registry/new-york/ui/button"
import {
  Comparison,
  ComparisonHandle,
  ComparisonItem
} from "@/registry/new-york/ui/comparison"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

/** A bay with a lighthouse, in the colors given. */
const bay = (
  { hills, horizon, lamp, sea, sky, sun }: Record<
    "hills" | "horizon" | "lamp" | "sea" | "sky" | "sun",
    string
  >
) =>
  `data:image/svg+xml,${
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${horizon}"/></linearGradient></defs><rect width="640" height="360" fill="url(#s)"/><circle cx="210" cy="120" r="34" fill="${sun}"/><path d="M0 230 90 170l90 40 120-80 130 90 90-40 120 60v90H0z" fill="${hills}"/><rect y="240" width="640" height="120" fill="${sea}"/><path d="M430 270q60-46 130-34t80 50v74H400z" fill="${hills}"/><path d="M496 244l8-110h28l8 110z" fill="#f5f5f4"/><path d="M501 180h34l2 26h-38z" fill="#b91c1c"/><rect x="500" y="112" width="36" height="24" fill="${lamp}"/><path d="M494 112h48l-24-20z" fill="#7f1d1d"/></svg>`
    )
  }`

const day = bay({
  sky: "#7dd3fc",
  horizon: "#e0f2fe",
  sun: "#fde68a",
  hills: "#4d7c5a",
  sea: "#0e7490",
  lamp: "#d6d3d1"
})

const night = bay({
  sky: "#0b1033",
  horizon: "#312e81",
  sun: "#e2e8f0",
  hills: "#1e293b",
  sea: "#0f172a",
  lamp: "#fde047"
})

const ComparisonDemoMessage = UiSchema.TaggedEnum({
  MovedDivider: { split: Schema.Number }
})

export const ComparisonDemo = Html.component({
  name: "ComparisonDemo",
  model: Schema.Struct({ split: Schema.Number }),
  message: ComparisonDemoMessage
}).make({
  init: () => ({ split: 50 }),
  update: {
    MovedDivider: ($, { split }) => $.evolve({ split: () => split })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-lg flex-col gap-3").children(
      Comparison(h, { value: model.split }).children(
        ComparisonItem(h, { side: "start" }).children(
          h.img.attrs({ src: day, alt: "The bay by day" })
        ),
        ComparisonItem(h, { side: "end" }).children(
          h.img.attrs({ src: night, alt: "The bay at night" })
        ),
        ComparisonHandle(h, { value: model.split })
          .attr("aria-label", "How much of the day shows")
          .on(
            "input",
            ({ value }) =>
              ComparisonDemoMessage.MovedDivider({ split: Number(value) })
          )
      ),
      h.div.class("flex items-center justify-between gap-2").children(
        h.output.class("text-muted-foreground text-sm tabular-nums").children(
          `${model.split}% day, ${100 - model.split}% night`
        ),
        h.div.class("flex gap-2").children(
          Button(h, { variant: "outline", size: "sm" })
            .on("click", ComparisonDemoMessage.MovedDivider({ split: 100 }))
            .children("Day"),
          Button(h, { variant: "outline", size: "sm" })
            .on("click", ComparisonDemoMessage.MovedDivider({ split: 0 }))
            .children("Night")
        )
      )
    )
})
