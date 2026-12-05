import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldLabel } from "ui-effect-sdk/field"
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuList,
  TriggerMenuStatus
} from "ui-effect-sdk/trigger-menu"

export const entries = ["trigger-menu", "field"]

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" }
]

const Message = UiSchema.TaggedEnum({
  ToggledSuggestions: { open: Schema.Boolean, source: Schema.String }
})

export const Demo = Html.component({
  name: "TriggerMenuDemo",
  model: Schema.Struct({ open: Schema.Boolean, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, source: "none yet" }),
  update: {
    ToggledSuggestions: ($, { open, source }) =>
      $.evolve({ open: () => open, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      TriggerMenu(h)
        .prop("triggers", [{ char: "@", type: "mention", items: people }])
        .pipe(
          TriggerMenu.open(
            model.open,
            (open, { source }) => Message.ToggledSuggestions({ open, source })
          )
        )
        .children(
          Field(h)(
            FieldLabel(h)("Message"),
            TriggerMenuInput(h)(
              h.textarea.attr("placeholder", "Type @ to mention someone…")
            )
          ),
          h.div.attr("data-slot", "visually-hidden").children(
            TriggerMenuStatus(h)
          ),
          TriggerMenuContent(h)(
            TriggerMenuEmpty(h)("No one found"),
            TriggerMenuList(h)
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: suggestions ${
          model.open ? "open" : "closed"
        }, last change from ${model.source}`
      )
    )
})
