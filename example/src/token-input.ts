// A Token Input whose value the Model controls, with an @ trigger menu inside,
// next to one that keeps its own value.
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { TokenInput, TokenInputEditor } from "ui-effect-sdk/token-input"
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuList
} from "ui-effect-sdk/trigger-menu"

const people = [
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" }
]

export const Draft = Schema.Array(
  Schema.Union([Schema.String, Schema.Record(Schema.String, Schema.Unknown)])
)

const Message = UiSchema.TaggedEnum({ Drafted: { draft: Draft } })

export const Mentions = Html.component({
  name: "Mentions",
  model: Schema.Struct({ draft: Draft }),
  message: Message
}).make({
  init: () => ({ draft: [] }),
  update: {
    // Refused: a draft with "!".
    Drafted: ($, { draft }) =>
      JSON.stringify(draft).includes("!")
        ? $.model
        : $.evolve({ draft: () => draft })
  },
  view: (h, model) => {
    const menu = () =>
      TriggerMenu(h)
        .prop("triggers", [{ char: "@", type: "mention", items: people }])
        .children(TriggerMenuContent(h)(TriggerMenuList(h)))

    return h.div.children(
      TokenInput(h)
        .attr("id", "controlled")
        .pipe(
          TokenInput.value(
            Draft,
            model.draft,
            (draft) => Message.Drafted({ draft })
          )
        )
        .children(
          TokenInputEditor(h).attr("aria-label", "Model value"),
          menu()
        ),
      TokenInput(h)
        .attr("id", "uncontrolled")
        .children(
          TokenInputEditor(h).attr("aria-label", "Own value"),
          menu()
        ),
      h.output.attr("data-testid", "model").children(JSON.stringify(model))
    )
  }
})
