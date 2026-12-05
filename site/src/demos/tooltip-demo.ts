import { Icon } from "#site/lib/icon"
import { BookmarkIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tooltip, TooltipContent, TooltipTrigger } from "ui-effect-sdk/tooltip"

export const entries = ["tooltip"]

const Message = UiSchema.TaggedEnum({
  ToggledHint: { open: Schema.Boolean, source: Schema.String },
  PressedShowHint: {}
})

export const Demo = Html.component({
  name: "TooltipDemo",
  model: Schema.Struct({ open: Schema.Boolean, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, source: "none yet" }),
  update: {
    ToggledHint: ($, { open, source }) =>
      $.evolve({ open: () => open, source: () => source }),
    PressedShowHint: ($) =>
      $.evolve({ open: () => true, source: () => "Show hint button" })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").class("mb-6").children(
        h.button
          .attr("type", "button")
          .on("click", Message.PressedShowHint())
          .children("Show hint")
      ),
      Tooltip(h)
        .pipe(
          Tooltip.open(
            model.open,
            (open, { source }) => Message.ToggledHint({ open, source })
          )
        )
        .children(
          TooltipTrigger(h)(
            h.button
              .attr("type", "button")
              .attr("aria-label", "Add to library")
              .children(Icon(h, BookmarkIcon))
          ),
          TooltipContent(h)("Add to library")
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${
          model.open ? "open" : "closed"
        }, last change from ${model.source}`
      )
    )
})
