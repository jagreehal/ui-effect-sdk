// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/switch" and import "@ui-sdk/web/field"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel
} from "@/registry/new-york/ui/field"
import { Switch, SwitchElement } from "@/registry/new-york/ui/switch"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const SwitchDemoMessage = UiSchema.TaggedEnum({
  ToggledFlightMode: { on: Schema.Boolean },
  ToggledHotspot: { on: Schema.Boolean }
})

export const SwitchDemo = Html.component({
  name: "SwitchDemo",
  model: Schema.Struct({
    radio: Schema.Literals(["flight", "online", "sharing"]),
    note: Schema.String
  }),
  message: SwitchDemoMessage
}).make({
  init: () => ({ radio: "sharing", note: "Sharing with 2 devices." }),
  update: {
    // Flight mode ends sharing: the Model can't hold both.
    ToggledFlightMode: ($, { on }) =>
      $.evolve({
        radio: () => (on ? "flight" : "online"),
        note: () => on ? "Flight mode ended sharing." : "Back online."
      }),
    ToggledHotspot: ($, { on }) =>
      // Refused: there is no connection to share.
      $.model.radio === "flight"
        ? $.evolve({
          note: () => "Turn flight mode off first. The hotspot stayed off."
        })
        : $.evolve({
          radio: () => (on ? "sharing" : "online"),
          note: () => on ? "Sharing with 0 devices." : "Hotspot off."
        })
  },
  view: (h, model) =>
    FieldGroup(h, { class: "max-w-xs" }).children(
      Field(h, { orientation: "horizontal" }).children(
        FieldLabel(h, { class: "flex-1" }).children("Flight mode"),
        Switch(h).pipe(
          SwitchElement.checked(
            model.radio === "flight",
            (on) => SwitchDemoMessage.ToggledFlightMode({ on })
          )
        )
      ),
      Field(h, { orientation: "horizontal" }).children(
        FieldContent(h).children(
          FieldLabel(h).children("Hotspot"),
          FieldDescription(h).children("Share this connection.")
        ),
        Switch(h, { size: "sm", class: "mt-0.5" }).pipe(
          SwitchElement.checked(
            model.radio === "sharing",
            (on) => SwitchDemoMessage.ToggledHotspot({ on })
          )
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
