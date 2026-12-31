// Register the elements once, at your app's entry point: import "@ui-sdk/web/input"
import { Button } from "@/registry/new-york/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/registry/new-york/ui/card"
import { Input, InputControl } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const CardDemoMessage = UiSchema.TaggedEnum({
  TypedEmail: { email: Schema.String },
  TypedPassword: { password: Schema.String },
  SubmittedForm: {},
  ClickedSwitch: {}
})

const copy = {
  signIn: {
    title: "Your allotment",
    description: "Sign in to see its calendar.",
    button: "Sign in",
    other: "Sign up",
    done: "Signed in as"
  },
  signUp: {
    title: "Get a plot",
    description: "Make an account to join the waiting list.",
    button: "Sign up",
    other: "Sign in",
    done: "Made an account for"
  }
}

export const CardDemo = Html.component({
  name: "CardDemo",
  model: Schema.Struct({
    mode: Schema.Literals(["signIn", "signUp"]),
    email: Schema.String,
    password: Schema.String,
    note: Schema.String
  }),
  message: CardDemoMessage
}).make({
  init: () => ({
    mode: "signIn" as const,
    email: "",
    password: "",
    note: "A password has 8 characters or more."
  }),
  update: {
    TypedEmail: ($, { email }) => $.evolve({ email: () => email }),
    TypedPassword: ($, { password }) => $.evolve({ password: () => password }),
    ClickedSwitch: ($) =>
      $.evolve({ mode: (mode) => (mode === "signIn" ? "signUp" : "signIn") }),
    SubmittedForm: ($) => {
      const { email, mode, password } = $.model

      // Refused: an address needs an @, and a password 8 characters.
      if (!/^\S+@\S+$/.test(email)) {
        return $.evolve({ note: () => "That isn't an email address." })
      }

      if (password.length < 8) {
        return $.evolve({
          note: () => `The password is ${8 - password.length} too short.`
        })
      }

      return $.evolve({
        password: () => "",
        note: () => `${copy[mode].done} ${email}.`
      })
    }
  },
  view: (h, model) => {
    const text = copy[model.mode]

    return h.form
      .class("w-full max-w-sm")
      .attr("novalidate", "")
      .on("submit", CardDemoMessage.SubmittedForm(), { preventDefault: true })
      .children(
        Card(h).children(
          CardHeader(h).children(
            CardTitle(h).children(text.title),
            CardDescription(h).children(text.description),
            CardAction(h).children(
              Button(h, { variant: "link", size: "sm" })
                .on("click", CardDemoMessage.ClickedSwitch())
                .children(text.other)
            )
          ),
          CardContent(h, { class: "flex flex-col gap-4" }).children(
            h.div.class("grid gap-2").children(
              Label(h).attr("for", h.id("email")).children("Email"),
              Input.text(h, {
                input: InputControl(h).attrs({
                  id: h.id("email"),
                  type: "email",
                  autocomplete: "email",
                  placeholder: "wren@example.com"
                }),
                value: model.email,
                onChange: (email) => CardDemoMessage.TypedEmail({ email })
              })
            ),
            h.div.class("grid gap-2").children(
              Label(h).attr("for", h.id("password")).children("Password"),
              Input.text(h, {
                input: InputControl(h).attrs({
                  id: h.id("password"),
                  type: "password",
                  autocomplete: model.mode === "signUp"
                    ? "new-password"
                    : "current-password"
                }),
                value: model.password,
                onChange: (password) =>
                  CardDemoMessage.TypedPassword({ password })
              })
            )
          ),
          CardFooter(h, { class: "flex-col gap-2" }).children(
            Button(h, { class: "w-full" }).attr("type", "submit").children(
              text.button
            ),
            h.output.class("text-muted-foreground text-sm").children(
              model.note
            )
          )
        )
      )
  }
})
