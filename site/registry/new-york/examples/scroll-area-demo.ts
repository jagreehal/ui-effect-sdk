// Register the elements once, at your app's entry point: import "@ui-sdk/web/scroll-area"
import { ScrollArea } from "@/registry/new-york/ui/scroll-area"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

const stops = Array.from({ length: 40 }, (_, index) => `Stop ${index + 1}`)

const swatches = [
  { name: "Moss", class: "from-lime-300 to-emerald-700" },
  { name: "Dusk", class: "from-indigo-300 to-purple-800" },
  { name: "Clay", class: "from-orange-200 to-rose-700" },
  { name: "Tide", class: "from-cyan-200 to-blue-800" },
  { name: "Straw", class: "from-yellow-100 to-amber-600" }
]

export const ScrollAreaDemo = Html.component({
  name: "ScrollAreaDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class(
      "flex w-full flex-col items-center justify-center gap-6 sm:flex-row"
    )
      .children(
        ScrollArea(h, {
          label: "Bus stops",
          class: "h-72 w-48 shrink-0 rounded-xl border"
        }).children(
          h.div.class("p-4 text-sm").children(
            h.p.class("mb-3 font-medium").children("Line 9"),
            h.ul.class("divide-y").children(
              stops.map((stop) =>
                h.li.key(stop).class("py-2 tabular-nums").children(stop)
              )
            )
          )
        ),
        ScrollArea(h, {
          label: "Paints",
          orientation: "horizontal",
          class: "w-full max-w-72 rounded-xl border"
        }).children(
          h.div.class("flex w-max gap-3 p-4").children(
            swatches.map((swatch) =>
              h.figure.key(swatch.name).class("text-xs").children(
                h.div.class(
                  `h-40 w-28 rounded-lg bg-linear-to-br ${swatch.class}`
                ),
                h.figcaption.class("text-muted-foreground pt-2").children(
                  swatch.name
                )
              )
            )
          )
        )
      )
})
