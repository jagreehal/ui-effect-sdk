// Register the elements once, at your app's entry point: import "@ui-sdk/web/checkbox"
import {
  Checkbox,
  CheckboxElement,
  CheckboxGroup,
  CheckboxGroupElement
} from "@/registry/new-york/ui/checkbox"
import { Label } from "@/registry/new-york/ui/label"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const toppings = [
  { value: "olives", label: "Olives" },
  { value: "peppers", label: "Peppers" },
  { value: "mushrooms", label: "Mushrooms" }
]

const CheckboxDemoMessage = UiSchema.TaggedEnum({
  ToggledTerms: { accepted: Schema.Boolean },
  ChoseToppings: { chosen: Schema.Array(Schema.String) }
})

export const CheckboxDemo = Html.component({
  name: "CheckboxDemo",
  model: Schema.Struct({
    accepted: Schema.Boolean,
    chosen: Schema.Array(Schema.String),
    note: Schema.String
  }),
  message: CheckboxDemoMessage
}).make({
  init: () => ({
    accepted: false,
    chosen: ["olives"],
    note: "Accept the terms to change the toppings."
  }),
  update: {
    ToggledTerms: ($, { accepted }) =>
      $.evolve({
        accepted: () => accepted,
        note: () => accepted ? "Terms accepted." : "Terms withdrawn."
      }),
    ChoseToppings: ($, { chosen }) => {
      // Refused: nothing changes before the terms are accepted.
      if (!$.model.accepted) {
        return $.evolve({
          note: () => "Accept the terms first, so the toppings were kept."
        })
      }

      return $.evolve({
        chosen: () => chosen,
        note: () => `${chosen.length} of ${toppings.length} toppings.`
      })
    }
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-60 flex-col gap-4").children(
      h.div.class("flex items-center gap-2").children(
        Checkbox(h).attr("id", "checkbox-demo-terms").pipe(
          CheckboxElement.checked(
            model.accepted,
            (checked) =>
              CheckboxDemoMessage.ToggledTerms({ accepted: checked === true })
          )
        ),
        Label(h).attr("for", "checkbox-demo-terms").children(
          "Accept the terms"
        )
      ),
      CheckboxGroup(h)
        .attrs({
          "aria-label": "Toppings",
          "all-values": toppings.map(({ value }) => value).join(",")
        })
        .pipe(
          CheckboxGroupElement.value(
            model.chosen,
            (chosen) => CheckboxDemoMessage.ChoseToppings({ chosen })
          )
        )
        .children(
          Label(h).children(
            Checkbox(h).attr("parent", ""),
            "Every topping"
          ),
          ...toppings.map(({ label, value }) =>
            Label(h, { class: "ms-6" }).children(
              Checkbox(h).attr("value", value),
              label
            )
          )
        ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
