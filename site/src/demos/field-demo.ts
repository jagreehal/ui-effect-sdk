import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel
} from "ui-effect-sdk/field"
import { Input } from "ui-effect-sdk/input"

export const entries = ["field", "input"]

const TAKEN = new Set(["hollis", "admin", "support"])

const Message = UiSchema.TaggedEnum({
  TypedUsername: { username: Schema.String }
})

export const Demo = Html.component({
  name: "FieldDemo",
  model: Schema.Struct({ username: Schema.String }),
  message: Message
}).make({
  init: () => ({ username: "hollis" }),
  update: {
    TypedUsername: ($, { username }) => $.evolve({ username: () => username })
  },
  view: (h, model) => {
    const taken = TAKEN.has(model.username.trim().toLowerCase())

    return h.div.attr("data-slot", "stack").children(
      Field(h).prop("invalid", taken).children(
        FieldLabel(h)("Username"),
        Input.text(h, {
          input: h.input.attrs({
            name: "username",
            placeholder: "hollis",
            autocomplete: "username"
          }),
          value: model.username,
          onChange: (username) => Message.TypedUsername({ username })
        }),
        FieldDescription(h)("Choose a unique username for your account."),
        FieldError(h)(`${model.username} is taken. Try another.`)
      ),
      h.output.attr("data-slot", "output").children(
        `Model: "${model.username}", ${taken ? "taken" : "available"}`
      )
    )
  }
})
