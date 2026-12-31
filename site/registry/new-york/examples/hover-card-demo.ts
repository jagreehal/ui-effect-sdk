// Register the elements once, at your app's entry point: import "@ui-sdk/web/hover-card"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger
} from "@/registry/new-york/ui/hover-card"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const HoverCardDemoMessage = UiSchema.TaggedEnum({
  ToggledPreview: { open: Schema.Boolean }
})

export const HoverCardDemo = Html.component({
  name: "HoverCardDemo",
  model: Schema.Struct({ open: Schema.Boolean, previews: Schema.Number }),
  message: HoverCardDemoMessage
}).make({
  init: () => ({ open: false, previews: 0 }),
  update: {
    ToggledPreview: ($, { open }) =>
      $.evolve({
        open: () => open,
        previews: (count) => open ? count + 1 : count
      })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-3 text-sm").children(
      h.p.children(
        "The harbour plan was drawn by ",
        HoverCard(h).attrs({ delay: "150", "close-delay": "150" }).pipe(
          HoverCard.open(
            model.open,
            (open) => HoverCardDemoMessage.ToggledPreview({ open })
          )
        ).children(
          HoverCardTrigger(h)(
            h.a
              .class(
                "focus-visible:ring-ring/50 rounded-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-3"
              )
              .attr("href", "#installation")
              .children("Ines Calder")
          ),
          HoverCardContent(h).children(
            h.div.class("flex gap-3").children(
              h.span
                .class(
                  "grid size-9 shrink-0 place-items-center rounded-full bg-linear-to-br from-sky-200 to-indigo-300 text-xs font-medium text-indigo-950"
                )
                .attr("aria-hidden", "true")
                .children("IC"),
              h.div.class("grid gap-1").children(
                h.p.class("font-medium").children("Ines Calder"),
                h.p.children(
                  "Maps old ports and the ferries that still use them."
                ),
                h.p.class("text-muted-foreground text-xs").children(
                  "42 drawings, last one in May"
                )
              )
            )
          )
        ),
        "."
      ),
      h.output.class("text-muted-foreground").children(
        `Previewed ${model.previews} ${model.previews === 1 ? "time" : "times"}`
      )
    )
})
