import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Switch, SwitchThumb } from "ui-effect-sdk/switch"

// The @ui-sdk/web entries this demo uses. The site imports them once
// hydration has started; an app without server rendering can import
// "@ui-sdk/web/switch" at its entry point instead.
export const entries = ["switch"]

const Message = UiSchema.TaggedEnum({
  ToggledAirplaneMode: { on: Schema.Boolean, source: Schema.String }
})

export const Demo = Html.component({
  name: "SwitchDemo",
  model: Schema.Struct({ airplaneMode: Schema.Boolean, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ airplaneMode: false, source: "none yet" }),
  update: {
    ToggledAirplaneMode: ($, { on, source }) =>
      $.evolve({ airplaneMode: () => on, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.label.attr("data-slot", "label").children(
        "Airplane mode",
        Switch(h)
          .pipe(
            Switch.checked(
              model.airplaneMode,
              (on, { source }) => Message.ToggledAirplaneMode({ on, source })
            )
          )
          .children(SwitchThumb(h))
      ),
      h.output.attr("data-slot", "output").children(
        `Model: ${
          model.airplaneMode ? "on" : "off"
        }, last change from ${model.source}`
      )
    )
})
