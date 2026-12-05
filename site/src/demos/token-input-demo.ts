import { Predicate, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldLabel } from "ui-effect-sdk/field"
import { TokenInput, TokenInputEditor } from "ui-effect-sdk/token-input"

export const entries = ["token-input", "field"]

const people = [
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" }
]

const Token = Schema.Record(Schema.String, Schema.Unknown)

const Draft = Schema.Array(Schema.Union([Schema.String, Token]))

type Draft = typeof Draft.Type

const Message = UiSchema.TaggedEnum({
  EditedMessage: { draft: Draft, source: Schema.String },
  PressedMention: { value: Schema.String, label: Schema.String }
})

const readout = (draft: Draft): string =>
  draft
    .map((part) => (Predicate.isString(part) ? part : `@${String(part.label)}`))
    .join("")

const mentions = (draft: Draft, value: string): boolean =>
  draft.some((part) => !Predicate.isString(part) && part.value === value)

export const Demo = Html.component({
  name: "TokenInputDemo",
  model: Schema.Struct({ draft: Draft, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ draft: ["Ship the release notes with "], source: "none yet" }),
  update: {
    EditedMessage: ($, { draft, source }) =>
      $.evolve({ draft: () => draft, source: () => source }),
    // Refused: each person is mentioned once.
    PressedMention: ($, { label, value }) =>
      mentions($.model.draft, value) ? $.model : $.evolve({
        draft: (draft) => [...draft, { type: "mention", value, label }, " "],
        source: () => "Mention button"
      })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "row").children(
        ...people.map((person) =>
          h.button
            .key(person.value)
            .attr("type", "button")
            .disabled(mentions(model.draft, person.value))
            .on("click", Message.PressedMention(person))
            .children(`Mention ${person.label.split(" ")[0]}`)
        )
      ),
      Field(h)(
        FieldLabel(h)("Message"),
        TokenInput(h)
          .pipe(
            TokenInput.value(
              Draft,
              model.draft,
              (draft, { source }) => Message.EditedMessage({ draft, source })
            )
          )
          .children(TokenInputEditor(h))
      ),
      h.output.attr("data-slot", "output").children(
        `Model: "${readout(model.draft)}", last change from ${model.source}`
      )
    )
})
