// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/popover" and import "@ui-sdk/web/progress"
import { Button } from "@/registry/new-york/ui/button"
import { Context } from "@/registry/new-york/ui/context"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const LIMIT = 128_000

const INSTRUCTIONS = 3200

const FILE = 34_000

const ContextDemoMessage = UiSchema.TaggedEnum({
  ClickedAttach: {},
  ClickedCompact: {}
})

export const ContextDemo = Html.component({
  name: "ContextDemo",
  model: Schema.Struct({
    messages: Schema.Number,
    files: Schema.Number,
    note: Schema.String
  }),
  message: ContextDemoMessage
}).make({
  init: () => ({
    messages: 6840,
    files: 0,
    note: "Attach a few files to fill the window."
  }),
  update: {
    ClickedAttach: ($) => {
      const free = LIMIT - INSTRUCTIONS - $.model.messages - $.model.files

      // Refused: the file doesn't fit in what's left.
      return FILE > free
        ? $.evolve({
          note: () => "That file won't fit. Compact the chat first."
        })
        : $.evolve({
          files: (files) => files + FILE,
          note: () => "Attached a file of 34,000 tokens."
        })
    },
    ClickedCompact: ($) =>
      $.set({
        messages: 1900,
        files: 0,
        note: "Compacted: a summary stands in for the chat and its files."
      })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-4").children(
      Context(h, {
        limit: LIMIT,
        tokens: {
          Instructions: INSTRUCTIONS,
          Messages: model.messages,
          Files: model.files
        }
      }),
      h.div.class("flex flex-wrap justify-center gap-2").children(
        Button(h, { variant: "secondary", size: "sm" })
          .on("click", ContextDemoMessage.ClickedAttach())
          .children("Attach a file"),
        Button(h, { variant: "secondary", size: "sm" })
          .on("click", ContextDemoMessage.ClickedCompact())
          .children("Compact")
      ),
      h.output.class("text-muted-foreground text-center text-sm").children(
        model.note
      )
    )
})
