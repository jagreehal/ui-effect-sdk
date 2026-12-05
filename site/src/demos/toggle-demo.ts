import { Icon } from "#site/lib/icon"
import { StarIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Toggle, ToggleIcon } from "ui-effect-sdk/toggle"

export const entries = ["toggle"]

const Message = UiSchema.TaggedEnum({
  StarredRoadmap: { starred: Schema.Boolean, source: Schema.String }
})

export const Demo = Html.component({
  name: "ToggleDemo",
  model: Schema.Struct({ starred: Schema.Boolean, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ starred: false, source: "none yet" }),
  update: {
    StarredRoadmap: ($, { starred, source }) =>
      $.evolve({ starred: () => starred, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "card").class("w-80 items-center").children(
        h.div.attr("data-slot", "stack").class("min-w-0 flex-1").children(
          h.h3("Q3 Roadmap"),
          h.p.attr("data-slot", "hint").children("Edited by Hollis Grant")
        ),
        Toggle(h)
          .pipe(
            Toggle.pressed(
              model.starred,
              (starred, { source }) =>
                Message.StarredRoadmap({ starred, source })
            )
          )
          .children(
            h.button.attr("type", "button").attr("aria-label", "Star").children(
              ToggleIcon(h).attr("data-variant", "fill").children(
                Icon(h, StarIcon)
              )
            )
          )
      ),
      h.output.attr("data-slot", "output").children(
        `Model: ${
          model.starred ? "starred" : "not starred"
        }, last change from ${model.source}`
      )
    )
})
