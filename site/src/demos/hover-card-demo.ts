import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger
} from "ui-effect-sdk/hover-card"

export const entries = ["hover-card"]

const Message = UiSchema.TaggedEnum({
  ToggledPreview: { open: Schema.Boolean, source: Schema.String }
})

export const Demo = Html.component({
  name: "HoverCardDemo",
  model: Schema.Struct({ open: Schema.Boolean, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, source: "none yet" }),
  update: {
    ToggledPreview: ($, { open, source }) =>
      $.evolve({ open: () => open, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.p.children(
        "Reviewed by ",
        HoverCard(h)
          .pipe(
            HoverCard.open(
              model.open,
              (open, { source }) => Message.ToggledPreview({ open, source })
            )
          )
          .children(
            HoverCardTrigger(h)(
              h.a.attr("href", "https://example.com/people/hollis").children(
                "@hollis"
              )
            ),
            HoverCardContent(h).attr("hidden", "").children(
              h.div.attr("data-slot", "row").children(
                h.span.attrs({ "data-slot": "initials", "aria-hidden": "true" })
                  .children("HG"),
                h.div.attr("data-slot", "stack").children(
                  h.p("Hollis Grant"),
                  h.p(
                    "Design engineer on the payments team. Writes about forms and motion."
                  ),
                  h.p.attr("data-slot", "hint").children("Joined March 2021")
                )
              )
            )
          )
      ),
      h.output.attr("data-slot", "output").children(
        `Model: ${
          model.open ? "open" : "closed"
        }, last change from ${model.source}`
      )
    )
})
