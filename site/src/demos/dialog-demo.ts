import { Icon } from "#site/lib/icon"
import { XIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger
} from "ui-effect-sdk/dialog"
import { Field, FieldLabel } from "ui-effect-sdk/field"
import { Input } from "ui-effect-sdk/input"

export const entries = ["dialog", "field", "input"]

const Message = UiSchema.TaggedEnum({
  ToggledShare: {
    open: Schema.Boolean,
    reason: Schema.String,
    source: Schema.String
  }
})

export const Demo = Html.component({
  name: "DialogDemo",
  model: Schema.Struct({
    open: Schema.Boolean,
    reason: Schema.String,
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ open: false, reason: "none yet", source: "none yet" }),
  update: {
    ToggledShare: ($, { open, reason, source }) =>
      $.evolve({ open: () => open, reason: () => reason, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Dialog(h)
        .pipe(
          Dialog.open(
            model.open,
            (open, { reason, source }) =>
              Message.ToggledShare({ open, reason, source })
          )
        )
        .children(
          DialogTrigger(h)(h.button.attr("type", "button").children("Share")),
          DialogBackdrop(h).attr("hidden", ""),
          DialogContent(h).attr("hidden", "").children(
            h.div.attr("data-slot", "stack").children(
              DialogTitle(h)("Share link"),
              DialogDescription(h)(
                "Anyone on the Atlas team with this link can view the roadmap."
              )
            ),
            Field(h)(
              FieldLabel(h)("Link"),
              Input(h)(
                h.input.attrs({
                  value: "https://atlas.dev/roadmap/q3",
                  readonly: ""
                })
              )
            ),
            h.div.attr("data-slot", "row").children(
              DialogClose(h)(
                h.button.attrs({ type: "button", "data-variant": "solid" })
                  .children("Done")
              )
            ),
            DialogClose(h)(
              h.button.attrs({ type: "button", "aria-label": "Close" })
                .children(Icon(h, XIcon))
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${
          model.open ? "open" : "closed"
        }, last change ${model.reason} from ${model.source}`
      )
    )
})
