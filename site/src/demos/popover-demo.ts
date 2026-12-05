import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldLabel } from "ui-effect-sdk/field"
import { Input } from "ui-effect-sdk/input"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger
} from "ui-effect-sdk/popover"

// The @ui-sdk/web entries this demo uses. The site imports them once
// hydration has started.
export const entries = ["popover", "field", "input"]

const Message = UiSchema.TaggedEnum({
  ToggledShare: { open: Schema.Boolean, source: Schema.String },
  CopiedLink: {}
})

export const Demo = Html.component({
  name: "PopoverDemo",
  model: Schema.Struct({
    open: Schema.Boolean,
    copied: Schema.Boolean,
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ open: false, copied: false, source: "none yet" }),
  update: {
    ToggledShare: ($, { open, source }) =>
      $.evolve({ open: () => open, source: () => source }),
    CopiedLink: ($) => $.evolve({ copied: () => true })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Popover(h)
        .pipe(
          Popover.open(
            model.open,
            (open, { source }) => Message.ToggledShare({ open, source })
          )
        )
        .children(
          PopoverTrigger(h)(h.button.attr("type", "button").children("Share")),
          PopoverContent(h)(
            PopoverTitle(h)("Share this document"),
            PopoverDescription(h)("Anyone with the link can view it."),
            Field(h)(
              FieldLabel(h)("Link"),
              Input(h)(
                h.input.attr("value", "acme.app/d/q3-roadmap").attr(
                  "readonly",
                  ""
                )
              )
            ),
            h.div.attr("data-slot", "row").children(
              PopoverClose(h)(
                h.button.attr("type", "button").children("Cancel")
              ),
              PopoverClose(h)(
                h.button.attr("type", "button").attr("data-variant", "solid")
                  .on("click", Message.CopiedLink())
                  .children("Copy link")
              )
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.open ? "open" : "closed"}, link ${
          model.copied ? "copied" : "not copied"
        }, last change from ${model.source}`
      )
    )
})
