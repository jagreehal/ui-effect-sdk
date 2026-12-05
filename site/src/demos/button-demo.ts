import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "ui-effect-sdk/button"

export const entries = ["button"]

const Message = UiSchema.TaggedEnum({
  SavedDraft: {}
})

export const Demo = Html.component({
  name: "ButtonDemo",
  model: Schema.Struct({ saves: Schema.Number }),
  message: Message
}).make({
  init: () => ({ saves: 0 }),
  update: {
    SavedDraft: ($) => $.evolve({ saves: (saves) => saves + 1 })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Button(h)(
        h.button
          .attr("type", "button")
          .on("click", Message.SavedDraft())
          .children("Save draft")
      ),
      h.output.attr("data-slot", "output").children(
        `Model: saved ${model.saves} ${model.saves === 1 ? "time" : "times"}`
      )
    )
})
