import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Resizable,
  ResizableHandle,
  ResizablePanel
} from "ui-effect-sdk/resizable"

export const entries = ["resizable"]

const Message = UiSchema.TaggedEnum({
  ResizedPanels: { layout: Schema.Array(Schema.Number), source: Schema.String }
})

export const Demo = Html.component({
  name: "ResizableDemo",
  model: Schema.Struct({
    layout: Schema.Array(Schema.Number),
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ layout: [35, 65], source: "none yet" }),
  update: {
    ResizedPanels: ($, { layout, source }) =>
      $.evolve({ layout: () => layout, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").class("w-full items-stretch").children(
      Resizable(h)
        .pipe(
          Resizable.layout(
            model.layout,
            (layout, { source }) => Message.ResizedPanels({ layout, source })
          )
        )
        .children(
          ResizablePanel(h).attr("min-size", "20").children(
            h.h3("Files"),
            h.ul(h.li("page.tsx"), h.li("layout.tsx"), h.li("globals.css"))
          ),
          ResizableHandle(h).attr("aria-label", "Resize files"),
          ResizablePanel(h).attr("min-size", "40").children(
            Resizable(h).attr("orientation", "vertical").children(
              ResizablePanel(h)
                .attr("default-size", "60")
                .attr("min-size", "30")
                .children(
                  h.h3("page.tsx"),
                  h.span.attr("data-slot", "hint").children("Saved just now")
                ),
              ResizableHandle(h).attr("aria-label", "Resize editor"),
              ResizablePanel(h)
                .attr("default-size", "40")
                .attr("min-size", "30")
                .children(
                  h.h3("Terminal"),
                  h.span.attr("data-slot", "hint").children(
                    "Ready on port 3000"
                  )
                )
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: layout [${
          model.layout.map((size) => Math.round(size)).join(", ")
        }], last change from ${model.source}`
      )
    )
})
