import { Guides } from "@/registry/new-york/ui/guides"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

const cells = [
  { value: "2", label: "stacked sections" },
  { value: "4", label: "lines a box" },
  { value: "3", label: "kinds of mark" }
]

export const GuidesDemo = Html.component({
  name: "GuidesDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("w-full max-w-lg px-4 py-4").children(
      h.section.class("relative px-10 py-10 text-center").children(
        // The section below draws the line between them.
        Guides(h, {
          gutter: true,
          rules: "top",
          class: "[--guides-extend:0px]"
        }),
        h.h3.class("text-lg font-semibold tracking-tight").children(
          "Drawn to scale"
        ),
        h.p.class("text-muted-foreground mt-1 text-sm text-balance").children(
          "The side lines run down both sections, and each boundary is drawn once."
        )
      ),
      h.section.class("relative grid grid-cols-3").children(
        Guides(h, { mark: "square", class: "[--guides-extend:0px]" }),
        ...cells.map(({ label, value }) =>
          h.div
            .key(label)
            .class(
              "border-dashed px-2 py-6 text-center not-last:border-e sm:px-4"
            )
            .children(
              h.p.class("text-2xl font-semibold tabular-nums").children(value),
              h.p.class("text-muted-foreground text-xs").children(label)
            )
        )
      ),
      h.div.class("relative mx-auto mt-12 w-fit px-8 py-5").children(
        Guides(h, { dashed: true, mark: "dot" }),
        h.p.class("text-center text-sm").children(
          "Dashed, with lines past the corners"
        )
      )
    )
})
