import { Schema } from "effect"
import { Html } from "effect/ui/html"
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport
} from "ui-effect-sdk/scroll-area"

export const entries = ["scroll-area"]

const tags = Array.from(
  { length: 50 },
  (_, index) => `v1.2.0-beta.${50 - index}`
)

export const Demo = Html.component({
  name: "ScrollAreaDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    ScrollArea(h)(
      ScrollAreaViewport(h)
        .attr("role", "region")
        .attr("aria-label", "Tags")
        .children(
          ScrollAreaContent(h)(
            h.h3("Tags"),
            h.ul(...tags.map((tag) => h.li(tag)))
          )
        ),
      ScrollAreaScrollbar(h)(ScrollAreaThumb(h))
    )
})
