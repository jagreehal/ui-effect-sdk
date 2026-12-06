// Register the elements once, at your app's entry point: import "@ui-sdk/web/token-input"
import {
  TokenInput,
  TokenInputEditor,
  TokenInputRoot
} from "@/registry/new-york/ui/token-input"
import { Predicate, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const people = [
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" }
]

const Token = Schema.Record(Schema.String, Schema.Unknown)

const Draft = Schema.Array(Schema.Union([Schema.String, Token]))

type Draft = typeof Draft.Type

const TokenInputDemoMessage = UiSchema.TaggedEnum({
  EditedDraft: { draft: Draft },
  PressedMention: { value: Schema.String, label: Schema.String }
})

const mentions = (draft: Draft, value: string) =>
  draft.some((part) => !Predicate.isString(part) && part.value === value)

export const TokenInputDemo = Html.component({
  name: "TokenInputDemo",
  model: Schema.Struct({ draft: Draft }),
  message: TokenInputDemoMessage
}).make({
  init: () => ({ draft: ["Ship the release notes with "] }),
  update: {
    EditedDraft: ($, { draft }) => $.evolve({ draft: () => draft }),
    // Refused: each person is mentioned once.
    PressedMention: ($, { label, value }) =>
      mentions($.model.draft, value)
        ? $.model
        : $.evolve({
          draft: (draft) => [...draft, { type: "mention", value, label }, " "]
        })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-sm flex-col gap-3").children(
      h.div.class("flex gap-2").children(
        ...people.map((person) =>
          h.button
            .key(person.value)
            .class(
              "bg-secondary text-secondary-foreground hover:bg-secondary/80 h-8 rounded-md px-3 text-sm font-medium disabled:pointer-events-none disabled:opacity-50"
            )
            .attr("type", "button")
            .disabled(mentions(model.draft, person.value))
            .on("click", TokenInputDemoMessage.PressedMention(person))
            .children(`Mention ${person.label.split(" ")[0] ?? person.label}`)
        )
      ),
      TokenInputRoot(h)
        .pipe(
          TokenInput.value(
            Draft,
            model.draft,
            (draft) => TokenInputDemoMessage.EditedDraft({ draft })
          )
        )
        .children(
          TokenInputEditor(h).attrs({
            "aria-label": "Message",
            placeholder: "Write a message"
          })
        )
    )
})
