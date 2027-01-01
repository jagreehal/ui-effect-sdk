import { Pin3D } from "@/registry/new-york/ui/pin-3d"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

export const Pin3dDemo = Html.component({
  name: "Pin3dDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Pin3D(
      h,
      { title: "View the walk", href: "#coast-path" },
      h.h3.class("font-semibold").children("The coast path"),
      h.p.class("text-muted-foreground mt-1 text-sm").children(
        "Eleven miles, two ferries and one very good bakery."
      ),
      h.svg
        .class("mt-4 block h-auto w-full rounded-lg")
        .attrs({
          viewBox: "0 0 240 170",
          role: "img",
          "aria-label": "A map with a dashed path along the shore"
        })
        .children(
          h.rect.attrs({ width: "240", height: "170", fill: "#0e7490" }),
          h.path.attrs({
            d: "M0 0 H240 V54 C206 60 196 92 160 88 C124 84 118 126 82 122 C46 118 34 146 0 142 Z",
            fill: "#bef264"
          }),
          h.path.attrs({
            d: "M0 0 H240 V20 C190 34 176 62 136 58 C96 54 88 96 48 88 C28 84 12 98 0 98 Z",
            fill: "#65a30d"
          }),
          h.path.attrs({
            d: "M12 128 C44 126 54 104 88 106 C122 108 126 72 160 74 C194 76 200 48 230 42",
            fill: "none",
            stroke: "#422006",
            "stroke-width": "3",
            "stroke-linecap": "round",
            "stroke-dasharray": "2 8"
          }),
          h.circle.attrs({ cx: "230", cy: "42", r: "5", fill: "#be123c" })
        )
    )
})
