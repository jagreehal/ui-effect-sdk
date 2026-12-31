import { Button } from "@/registry/new-york/ui/button"
import { Card3D, Card3DBody, Card3DItem } from "@/registry/new-york/ui/card-3d"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Card3dDemoMessage = UiSchema.TaggedEnum({
  ReservedSeat: {},
  ClickedCancel: {}
})

const limit = 2

export const Card3dDemo = Html.component({
  name: "Card3dDemo",
  model: Schema.Struct({ seats: Schema.Number, note: Schema.String }),
  message: Card3dDemoMessage
}).make({
  init: () => ({ seats: 0, note: "No seats reserved yet." }),
  update: {
    // Refused: two seats each, so everyone gets to go.
    ReservedSeat: ($) =>
      $.model.seats === limit
        ? $.evolve({ note: () => `${limit} seats each, so that's your lot.` })
        : $.evolve({
          seats: (seats) => seats + 1,
          note: () =>
            $.model.seats === 0 ? "1 seat reserved." : "2 seats reserved."
        }),
    ClickedCancel: ($) =>
      $.evolve({ seats: () => 0, note: () => "No seats reserved yet." })
  },
  view: (h, model) =>
    Card3D(h, { class: "p-2 sm:p-6" }).children(
      Card3DBody(h, { class: "flex flex-col gap-4" }).children(
        Card3DItem(h, { depth: 40 }).children(
          h.h3.class("text-lg font-semibold").children("Dawn over Tern Bay")
        ),
        Card3DItem(h, { depth: 50 }).children(
          h.p.class("text-muted-foreground text-sm").children(
            "A small boat, a flask of tea and the first light of the year."
          )
        ),
        Card3DItem(h, { depth: 80 }).children(
          h.svg
            .class("block h-auto w-full rounded-lg")
            .attrs({
              viewBox: "0 0 320 160",
              role: "img",
              "aria-label": "The sun rising behind hills over a calm bay"
            })
            .children(
              h.rect.attrs({ width: "320", height: "160", fill: "#fda4af" }),
              h.rect.attrs({ width: "320", height: "60", fill: "#fbbf24" })
                .attr("fill-opacity", "0.45"),
              h.circle.attrs({ cx: "210", cy: "92", r: "30", fill: "#fff7ed" }),
              h.path.attrs({
                d: "M0 98 L50 58 L92 88 L140 46 L196 100 L250 72 L320 104 V160 H0 Z",
                fill: "#9f1239",
                "fill-opacity": "0.7"
              }),
              h.rect.attrs({
                y: "104",
                width: "320",
                height: "56",
                fill: "#4c1d95"
              }),
              h.path.attrs({
                d: "M184 114 H238 M174 126 H248 M192 138 H230",
                stroke: "#fed7aa",
                "stroke-width": "3",
                "stroke-linecap": "round"
              })
            )
        ),
        Card3DItem(h, { depth: 60 })
          .children(
            h.div.class("flex items-center justify-between gap-2").children(
              Button(h, { variant: "ghost" })
                .disabled(model.seats === 0)
                .on("click", Card3dDemoMessage.ClickedCancel())
                .children("Cancel"),
              Button(h)
                .on("click", Card3dDemoMessage.ReservedSeat())
                .children("Reserve a seat")
            )
          ),
        h.output.class("text-muted-foreground text-sm").children(model.note)
      )
    )
})
