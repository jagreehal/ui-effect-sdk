// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/combobox" and import "@ui-sdk/web/field"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList
} from "@/registry/new-york/ui/combobox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel
} from "@/registry/new-york/ui/field"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const people = [
  { value: "amara", label: "Amara Diallo" },
  { value: "bram", label: "Bram Visser" },
  { value: "chiyo", label: "Chiyo Tanabe" },
  { value: "dario", label: "Dario Conti" },
  { value: "elin", label: "Elin Berg" }
]

const nameOf = (id: string) =>
  people.find(({ value }) => value === id)?.label ?? id

const Author = Schema.NullOr(Schema.String)

const Reviewers = Schema.Array(Schema.String)

const LIMIT = 2

const ComboboxDemoMessage = UiSchema.TaggedEnum({
  ChoseAuthor: { author: Author },
  ChoseReviewers: { reviewers: Reviewers }
})

export const ComboboxDemo = Html.component({
  name: "ComboboxDemo",
  model: Schema.Struct({
    author: Author,
    reviewers: Reviewers,
    refused: Schema.NullOr(Schema.String)
  }),
  message: ComboboxDemoMessage
}).make({
  init: () => ({ author: null, reviewers: ["elin"], refused: null }),
  update: {
    // The author can't stay on as their own reviewer.
    ChoseAuthor: ($, { author }) =>
      $.evolve({
        author: () => author,
        reviewers: (reviewers) => reviewers.filter((id) => id !== author),
        refused: () => null
      }),
    ChoseReviewers: ($, { reviewers }) => {
      if ($.model.author !== null && reviewers.includes($.model.author)) {
        return $.evolve({
          refused: () => `${nameOf($.model.author ?? "")} wrote it.`
        })
      }

      return reviewers.length > LIMIT
        ? $.evolve({ refused: () => `${LIMIT} reviewers are plenty.` })
        : $.evolve({ reviewers: () => reviewers, refused: () => null })
    }
  },
  view: (h, model) => {
    const list = () =>
      ComboboxContent(h).children(
        ComboboxEmpty(h).children("Nobody by that name."),
        ComboboxList(h)(
          ...people.map(({ label, value }) =>
            ComboboxItem(h).attrs({ value, label }).children(label)
          )
        )
      )

    return FieldGroup(h, { class: "max-w-xs" }).children(
      Field(h).children(
        FieldLabel(h).children("Author"),
        Combobox(h).class("block w-full").pipe(
          Combobox.value(
            Author,
            model.author,
            (author) => ComboboxDemoMessage.ChoseAuthor({ author })
          )
        ).children(
          ComboboxInput(h).attr("placeholder", "Who wrote it?"),
          list()
        )
      ),
      Field(h).attr("invalid", model.refused === null ? undefined : "")
        .children(
          FieldLabel(h).children("Reviewers"),
          Combobox(h).class("block w-full").attr("multiple", "").pipe(
            Combobox.value(
              Reviewers,
              model.reviewers,
              (reviewers) => ComboboxDemoMessage.ChoseReviewers({ reviewers })
            )
          ).children(
            ComboboxChips(h).children(
              ...model.reviewers.map((value) =>
                ComboboxChip(h, { value, label: nameOf(value) })
              ),
              ComboboxChipsInput(h).key("input").attr(
                "placeholder",
                "Add a person"
              )
            ),
            list()
          ),
          model.refused === null
            ? null
            : FieldError(h).key("error").children(model.refused),
          FieldDescription(h).children(
            `${model.reviewers.length} of ${LIMIT}, and never the author.`
          )
        )
    )
  }
})
