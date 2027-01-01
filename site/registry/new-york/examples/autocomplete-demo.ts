// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/autocomplete" and import "@ui-sdk/web/field"
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteControl,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList
} from "@/registry/new-york/ui/autocomplete"
import { Button } from "@/registry/new-york/ui/button"
import { Field, FieldLabel } from "@/registry/new-york/ui/field"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const herbs = [
  "Basil",
  "Bay leaf",
  "Chervil",
  "Chives",
  "Dill",
  "Marjoram",
  "Oregano",
  "Parsley",
  "Tarragon",
  "Thyme"
]

const LIMIT = 3

/** Whether `names` has this herb, however it is capitalised. */
const has = (names: ReadonlyArray<string>, herb: string) =>
  names.some((name) => name.toLowerCase() === herb.toLowerCase())

/** Why a herb can't be planted, or `null` when it can. */
const problem = (
  herb: string,
  planted: ReadonlyArray<string>
): string | null => {
  if (herb === "") {
    return "Name a herb first."
  }

  if (has(planted, herb)) {
    return `${herb} is planted already.`
  }

  return planted.length >= LIMIT
    ? `The box is full, so no room for ${herb}.`
    : null
}

const AutocompleteDemoMessage = UiSchema.TaggedEnum({
  TypedHerb: { herb: Schema.String },
  SubmittedHerb: {}
})

export const AutocompleteDemo = Html.component({
  name: "AutocompleteDemo",
  model: Schema.Struct({
    herb: Schema.String,
    planted: Schema.Array(Schema.String),
    note: Schema.String
  }),
  message: AutocompleteDemoMessage
}).make({
  init: () => ({
    herb: "",
    planted: [],
    note: `Room for ${LIMIT}. Any name will do.`
  }),
  update: {
    TypedHerb: ($, { herb }) => $.evolve({ herb: () => herb }),
    SubmittedHerb: ($) => {
      const herb = $.model.herb.trim()

      const refused = problem(herb, $.model.planted)

      return refused === null
        ? $.evolve({
          herb: () => "",
          planted: (planted) => [...planted, herb],
          note: () => has(herbs, herb) ? "" : `${herb} is new to us.`
        })
        : $.evolve({ note: () => refused })
    }
  },
  view: (h, model) =>
    h.form
      .class("flex w-full max-w-xs flex-col gap-3")
      .on("submit", AutocompleteDemoMessage.SubmittedHerb(), {
        preventDefault: true
      })
      .children(
        Field(h).children(
          FieldLabel(h).children("Herb"),
          h.div.class("flex gap-2").children(
            Autocomplete.text(h, {
              input: AutocompleteControl(h).attrs({
                placeholder: "Try “ch”",
                autocomplete: "off"
              }),
              value: model.herb,
              onChange: (herb) => AutocompleteDemoMessage.TypedHerb({ herb }),
              children: (input) => [
                AutocompleteInput(h)(input),
                AutocompleteContent(h).children(
                  AutocompleteEmpty(h).children("Not one we know."),
                  AutocompleteList(h)(
                    ...herbs.map((herb) =>
                      AutocompleteItem(h).attr("value", herb).children(herb)
                    )
                  )
                )
              ]
            }).class("block min-w-0 flex-1"),
            Button(h, { variant: "outline" }).attr("type", "submit").children(
              "Plant"
            )
          )
        ),
        h.output.class("text-muted-foreground text-sm").children(
          model.planted.length === 0
            ? ""
            : `Planted: ${model.planted.join(", ")}. `,
          model.note
        )
      )
})
