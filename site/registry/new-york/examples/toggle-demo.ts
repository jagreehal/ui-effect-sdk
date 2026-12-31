// Register the elements once, at your app's entry point: import "@ui-sdk/web/toggle"
import { Icon } from "@/registry/new-york/lib/icon"
import { BookmarkIcon } from "@/registry/new-york/lib/icons"
import { Toggle, ToggleButton } from "@/registry/new-york/ui/toggle"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const LIMIT = 2

const recipes = ["Lentil soup", "Plum tart", "Rye bread"]

const ToggleDemoMessage = UiSchema.TaggedEnum({
  ToggledBookmark: { recipe: Schema.String, on: Schema.Boolean }
})

export const ToggleDemo = Html.component({
  name: "ToggleDemo",
  model: Schema.Struct({
    saved: Schema.Array(Schema.String),
    note: Schema.String
  }),
  message: ToggleDemoMessage
}).make({
  init: () => ({ saved: [], note: `Keep up to ${LIMIT}.` }),
  update: {
    ToggledBookmark: ($, { on, recipe }) => {
      if (!on) {
        return $.evolve({
          saved: (saved) => saved.filter((name) => name !== recipe),
          note: () => `Let go of ${recipe}.`
        })
      }

      // Refused: there's no room for a third.
      return $.model.saved.length >= LIMIT
        ? $.evolve({
          note: () => `You keep ${LIMIT} already. Let one go for ${recipe}.`
        })
        : $.evolve({
          saved: (saved) => [...saved, recipe],
          note: () => `Kept ${recipe}.`
        })
    }
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-4").children(
      h.div.class("flex flex-wrap justify-center gap-2").children(
        ...recipes.map((recipe) =>
          Toggle(h).key(recipe)
            .pipe(
              Toggle.pressed(
                model.saved.includes(recipe),
                (on) => ToggleDemoMessage.ToggledBookmark({ recipe, on })
              )
            )
            .children(
              ToggleButton(h, { variant: "outline", size: "sm" }).children(
                Icon(h, BookmarkIcon, {
                  class: "group-data-pressed/toggle:fill-current"
                }),
                recipe
              )
            )
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
