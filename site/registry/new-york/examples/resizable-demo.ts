// Register the elements once, at your app's entry point: import "@ui-sdk/web/resizable"
import { Button } from "@/registry/new-york/ui/button"
import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from "@/registry/new-york/ui/resizable"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ResizableDemoMessage = UiSchema.TaggedEnum({
  ResizedColumns: { columns: Schema.Array(Schema.Number) },
  ResizedRows: { rows: Schema.Array(Schema.Number) },
  ClickedChapters: {}
})

const percent = (sizes: ReadonlyArray<number>) =>
  sizes.map((size) => Math.round(size)).join(" to ")

export const ResizableDemo = Html.component({
  name: "ResizableDemo",
  model: Schema.Struct({
    columns: Schema.Array(Schema.Number),
    rows: Schema.Array(Schema.Number)
  }),
  message: ResizableDemoMessage
}).make({
  init: () => ({ columns: [40, 60], rows: [30, 70] }),
  update: {
    ResizedColumns: ($, { columns }) => $.evolve({ columns: () => columns }),
    ResizedRows: ($, { rows }) => $.evolve({ rows: () => rows }),
    ClickedChapters: ($) =>
      $.evolve({
        columns: ([chapters]) => (chapters === 0 ? [40, 60] : [0, 100])
      })
  },
  view: (h, model) => {
    const pane = (title: string, detail: string) =>
      h.div.class(
        "flex h-full flex-col items-center justify-center gap-1 p-2 text-center text-sm"
      ).children(
        h.p.class("font-medium").children(title),
        h.p.class("text-muted-foreground text-xs").children(detail)
      )

    return h.div.class("flex w-full max-w-md flex-col gap-3").children(
      ResizablePanelGroup(h, { class: "h-52 rounded-xl border" })
        .pipe(
          Resizable.layout(
            model.columns,
            (columns) => ResizableDemoMessage.ResizedColumns({ columns })
          )
        )
        .children(
          ResizablePanel(h).attrs({ "min-size": "25", collapsible: "" })
            .children(pane("Chapters", "Drag past half to shut")),
          ResizableHandle(h, { withHandle: true }).attr(
            "aria-label",
            "Resize chapters"
          ),
          ResizablePanel(h).attr("min-size", "30").children(
            ResizablePanelGroup(h)
              .attr("orientation", "vertical")
              .pipe(
                Resizable.layout(
                  model.rows,
                  (rows) => ResizableDemoMessage.ResizedRows({ rows })
                )
              )
              .children(
                ResizablePanel(h).attr("min-size", "20").children(
                  pane("Outline", "What happens")
                ),
                ResizableHandle(h, { withHandle: true }).attr(
                  "aria-label",
                  "Resize outline"
                ),
                ResizablePanel(h).attr("min-size", "20").children(
                  pane("Draft", "How it is told")
                )
              )
          )
        ),
      h.div.class("flex items-center justify-between gap-3").children(
        h.output.class("text-muted-foreground text-sm tabular-nums").children(
          `Columns ${percent(model.columns)}, rows ${percent(model.rows)}`
        ),
        Button(h, { variant: "outline", size: "sm", class: "min-w-29" })
          .on("click", ResizableDemoMessage.ClickedChapters())
          .children(
            model.columns[0] === 0 ? "Show chapters" : "Hide chapters"
          )
      )
    )
  }
})
