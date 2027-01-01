// Register the elements once, at your app's entry point: import "@ui-sdk/web/listbox"
import {
  Listbox,
  ListboxElement,
  ListboxGroup,
  ListboxItem,
  ListboxLabel
} from "@/registry/new-york/ui/listbox"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const groups = [
  { label: "Coast", places: ["Porto", "Split", "Tallinn"] },
  { label: "Inland", places: ["Graz", "Toledo"] }
]

const Places = Schema.Array(Schema.String)

const LIMIT = 3

const ListboxDemoMessage = UiSchema.TaggedEnum({
  ChosePlaces: { places: Places }
})

export const ListboxDemo = Html.component({
  name: "ListboxDemo",
  model: Schema.Struct({ places: Places, note: Schema.String }),
  message: ListboxDemoMessage
}).make({
  init: () => ({ places: ["Porto"], note: `Up to ${LIMIT} stops.` }),
  update: {
    ChosePlaces: ($, { places }) => {
      if (places.length === 0) {
        return $.evolve({ note: () => "A trip needs a stop, so it was kept." })
      }

      return places.length > LIMIT
        ? $.evolve({ note: () => `${LIMIT} stops is the most.` })
        : $.evolve({
          places: () => places,
          note: () => `${places.join(", ")}.`
        })
    }
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-60 flex-col gap-3").children(
      Listbox(h).attrs({ "aria-label": "Stops", multiple: "" }).pipe(
        ListboxElement.value(
          Places,
          model.places,
          (places) => ListboxDemoMessage.ChosePlaces({ places })
        )
      ).children(
        ...groups.map(({ label, places }) =>
          ListboxGroup(h).children(
            ListboxLabel(h).children(label),
            ...places.map((place) =>
              ListboxItem(h).attr("value", place).children(place)
            )
          )
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
