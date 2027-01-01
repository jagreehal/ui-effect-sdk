// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/password-input" and import "@ui-sdk/web/field"
import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, CircleIcon } from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import { Field, FieldLabel } from "@/registry/new-york/ui/field"
import {
  PasswordInput,
  passwordInputClass,
  PasswordInputControl,
  PasswordInputToggle
} from "@/registry/new-york/ui/password-input"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const rules = [
  { label: "8 characters or more", met: (text: string) => text.length >= 8 },
  { label: "A digit", met: (text: string) => /\d/.test(text) },
  { label: "A capital letter", met: (text: string) => /[A-Z]/.test(text) }
]

const PasswordInputDemoMessage = UiSchema.TaggedEnum({
  TypedPassword: { password: Schema.String },
  ToggledPassword: { visible: Schema.Boolean },
  ClickedSave: {}
})

export const PasswordInputDemo = Html.component({
  name: "PasswordInputDemo",
  model: Schema.Struct({
    password: Schema.String,
    visible: Schema.Boolean,
    note: Schema.String
  }),
  message: PasswordInputDemoMessage
}).make({
  init: () => ({ password: "", visible: false, note: "Not saved yet." }),
  update: {
    TypedPassword: ($, { password }) =>
      $.evolve({ password: () => password, note: () => "Not saved yet." }),
    ToggledPassword: ($, { visible }) => $.evolve({ visible: () => visible }),
    ClickedSave: ($) => {
      const missing = rules.filter(({ met }) => !met($.model.password))

      // The note never holds the password, only what's missing from it.
      return missing.length > 0
        ? $.evolve({ note: () => `Not saved: ${missing.length} to go.` })
        : $.evolve({
          password: () => "",
          visible: () => false,
          note: () => "Password changed."
        })
    }
  },
  view: (h, model) =>
    h.form
      .class("flex w-full max-w-60 flex-col gap-3")
      .on("submit", PasswordInputDemoMessage.ClickedSave(), {
        preventDefault: true
      })
      .children(
        Field(h).children(
          FieldLabel(h).children("New password"),
          PasswordInput.text(h, {
            input: PasswordInputControl(h).attr("autocomplete", "new-password"),
            value: model.password,
            onChange: (password) =>
              PasswordInputDemoMessage.TypedPassword({ password }),
            children: [PasswordInputToggle(h)]
          }).class(passwordInputClass).pipe(
            PasswordInput.visible(
              model.visible,
              (visible) => PasswordInputDemoMessage.ToggledPassword({ visible })
            )
          )
        ),
        h.ul.class("flex flex-col gap-1 text-sm").children(
          ...rules.map(({ label, met }) => {
            const done = met(model.password)

            return h.li
              .class(
                done
                  ? "flex items-center gap-2"
                  : "text-muted-foreground flex items-center gap-2"
              )
              .children(
                Icon(h, done ? CheckIcon : CircleIcon, { class: "size-3.5" }),
                label,
                h.span.class("sr-only").children(done ? "met" : "not met")
              )
          })
        ),
        Button(h).attr("type", "submit").children("Save password"),
        h.output.class("text-muted-foreground text-sm").children(model.note)
      )
})
