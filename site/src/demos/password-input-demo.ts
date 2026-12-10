import type { IconData } from "#site/lib/icon"
import { Icon } from "#site/lib/icon"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldDescription, FieldLabel } from "ui-effect-sdk/field"
import {
  PasswordInput,
  PasswordInputToggle
} from "ui-effect-sdk/password-input"

// The @ui-sdk/web entries this demo uses. The site imports them once
// hydration has started.
export const entries = ["password-input", "field"]

const EyeIcon: IconData = {
  viewBox: "0 0 24 24",
  stroke: true,
  nodes: [
    ["path", {
      d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"
    }],
    ["circle", { cx: "12", cy: "12", r: "3" }]
  ]
}

const EyeOffIcon: IconData = {
  viewBox: "0 0 24 24",
  stroke: true,
  nodes: [
    ["path", {
      d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"
    }],
    ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242" }],
    ["path", {
      d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"
    }],
    ["path", { d: "m2 2 20 20" }]
  ]
}

const Message = UiSchema.TaggedEnum({
  TypedPassword: { password: Schema.String },
  ToggledVisible: { visible: Schema.Boolean, source: Schema.String }
})

export const Demo = Html.component({
  name: "PasswordInputDemo",
  model: Schema.Struct({
    password: Schema.String,
    visible: Schema.Boolean,
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ password: "", visible: false, source: "none yet" }),
  update: {
    TypedPassword: ($, { password }) => $.evolve({ password: () => password }),
    ToggledVisible: ($, { visible, source }) =>
      $.evolve({ visible: () => visible, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Field(h)(
        FieldLabel(h)("Password"),
        PasswordInput.text(h, {
          input: h.input.attr("autocomplete", "new-password"),
          value: model.password,
          onChange: (password) => Message.TypedPassword({ password }),
          children: [
            PasswordInputToggle(h)(
              h.button
                .attr("type", "button")
                .attr(
                  "aria-label",
                  model.visible ? "Hide password" : "Show password"
                )
                .children(Icon(h, EyeIcon), Icon(h, EyeOffIcon))
            )
          ]
        }).pipe(
          PasswordInput.visible(
            model.visible,
            (visible, { source }) => Message.ToggledVisible({ visible, source })
          )
        ),
        FieldDescription(h)("Use at least 8 characters.")
      ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.password.length} ${
          model.password.length === 1 ? "character" : "characters"
        }, ${
          model.visible ? "shown" : "hidden"
        }, last toggle from ${model.source}`
      )
    )
})
