import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList
} from "ui-effect-sdk/autocomplete"

export const entries = ["autocomplete"]

const cities = [
  "Amsterdam",
  "Berlin",
  "Copenhagen",
  "Dublin",
  "Lisbon",
  "London",
  "Madrid",
  "Paris",
  "Stockholm",
  "Vienna"
]

const Message = UiSchema.TaggedEnum({
  TypedCity: { city: Schema.String, source: Schema.String },
  ToggledOpen: { open: Schema.Boolean }
})

export const Demo = Html.component({
  name: "AutocompleteDemo",
  model: Schema.Struct({
    city: Schema.String,
    open: Schema.Boolean,
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ city: "", open: false, source: "none yet" }),
  update: {
    TypedCity: ($, { city, source }) =>
      $.evolve({ city: () => city, source: () => source }),
    ToggledOpen: ($, { open }) => $.evolve({ open: () => open })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Autocomplete(h)
        .pipe(
          Autocomplete.value(
            model.city,
            (city, { source }) => Message.TypedCity({ city, source })
          ),
          Autocomplete.open(model.open, (open) => Message.ToggledOpen({ open }))
        )
        .children(
          h.div.attr("data-slot", "stack").children(
            AutocompleteLabel(h)("Office city"),
            AutocompleteInput(h)(h.input.attr("placeholder", "e.g. Lisbon"))
          ),
          AutocompleteContent(h)(
            AutocompleteEmpty(h)("No cities found."),
            AutocompleteList(h)(
              ...cities.map((city) =>
                AutocompleteItem(h).attr("value", city).children(city)
              )
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: "${model.city}", ${
          model.open ? "open" : "closed"
        }, last change from ${model.source}`
      )
    )
})
