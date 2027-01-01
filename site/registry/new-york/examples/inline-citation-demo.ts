// Register the elements once, at your app's entry point: import "@ui-sdk/web/hover-card"
import { InlineCitation } from "@/registry/new-york/ui/inline-citation"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

export const InlineCitationDemo = Html.component({
  name: "InlineCitationDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex w-full max-w-md flex-col gap-4 text-sm leading-7")
      .children(
        h.p(
          "Swifts eat, drink and even sleep on the wing, and a young one can stay up for ten months after it leaves the nest. ",
          InlineCitation(h, {
            url: "https://www.swifts.example.org/flight",
            title: "Ten months without landing",
            description:
              "Loggers the weight of a paper clip followed thirteen birds from nest to nest."
          })
        ),
        h.p(
          "They come back to the same hole in the same wall each May, so a sealed roof can cost a pair its whole summer. ",
          InlineCitation(h, {
            url: "https://buildings.example.com/swift-bricks",
            title: "Swift bricks: a hollow brick for one nest",
            description:
              "Where to put them, how high, and why they need no cleaning."
          }),
          " A hollow brick near the eaves gives them another. ",
          InlineCitation(h, {
            url: "https://www.swifts.example.org/bricks",
            title: "What we learned from 400 bricks",
            description:
              "Two in five were used within three years, most of them in groups."
          })
        )
      )
})
