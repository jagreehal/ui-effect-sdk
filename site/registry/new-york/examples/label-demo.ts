// Register the elements once, at your app's entry point: import "@ui-sdk/web/checkbox"
import { Checkbox, CheckboxElement } from "@/registry/new-york/ui/checkbox"
import { inputClass } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const LabelDemoMessage = UiSchema.TaggedEnum({
  ToggledGift: { gift: Schema.Boolean },
  TypedNote: { note: Schema.String }
})

export const LabelDemo = Html.component({
  name: "LabelDemo",
  model: Schema.Struct({ gift: Schema.Boolean, note: Schema.String }),
  message: LabelDemoMessage
}).make({
  init: () => ({ gift: false, note: "" }),
  update: {
    ToggledGift: ($, { gift }) => $.evolve({ gift: () => gift }),
    TypedNote: ($, { note }) => $.evolve({ note: () => note })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-xs flex-col gap-4").children(
      h.div.class("flex items-center gap-2").children(
        Checkbox(h).attr("id", "label-demo-gift").pipe(
          CheckboxElement.checked(
            model.gift,
            (checked) =>
              LabelDemoMessage.ToggledGift({ gift: checked === true })
          )
        ),
        Label(h).attr("for", "label-demo-gift").children("This is a gift")
      ),
      // `group` and `data-disabled` fade the label with its field.
      h.div.class("group flex flex-col gap-2")
        .attr("data-disabled", model.gift ? undefined : "true")
        .children(
          Label(h).attr("for", "label-demo-note").children("Gift note"),
          h.input
            .class(inputClass)
            .attrs({ id: "label-demo-note", placeholder: "Happy birthday" })
            .disabled(!model.gift)
            .value(model.note)
            .on(
              "input",
              ({ value }) => LabelDemoMessage.TypedNote({ note: value })
            )
        ),
      h.output.class("text-muted-foreground text-sm").children(
        model.gift
          ? `Wrapped, with ${
            model.note === "" ? "no note" : `“${model.note}”`
          }.`
          : "Not a gift, so there's no note to write."
      )
    )
})
