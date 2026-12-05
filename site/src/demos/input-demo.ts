import { Icon } from "#site/lib/icon"
import { XIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldDescription, FieldLabel } from "ui-effect-sdk/field"
import { Input, InputClear, InputGroup } from "ui-effect-sdk/input"

export const entries = ["field", "input"]

const Message = UiSchema.TaggedEnum({
  ChangedWebsite: { website: Schema.String, reason: Schema.String }
})

export const Demo = Html.component({
  name: "InputDemo",
  model: Schema.Struct({ website: Schema.String, reason: Schema.String }),
  message: Message
}).make({
  init: () => ({ website: "hollisgrant.com", reason: "none yet" }),
  update: {
    // Lower case only, the way a domain is stored.
    ChangedWebsite: ($, { website, reason }) =>
      $.evolve({ website: () => website.toLowerCase(), reason: () => reason })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Field(h)(
        FieldLabel(h)("Website"),
        InputGroup(h)(
          h.span("https://"),
          Input.text(h, {
            input: h.input.attr("placeholder", "example.com"),
            value: model.website,
            onChange: (website, { reason }) =>
              Message.ChangedWebsite({ website, reason })
          }),
          InputClear(h)(
            h.button.attrs({ type: "button", "aria-label": "Clear website" })
              .children(Icon(h, XIcon))
          )
        ),
        FieldDescription(h)("Shown on your public profile.")
      ),
      h.output.attr("data-slot", "output").children(
        `Model: "${model.website}", last change ${model.reason}`
      )
    )
})
