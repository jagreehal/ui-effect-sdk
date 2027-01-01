// Register the elements once, at your app's entry point: import "@ui-sdk/web/switch"
import { EnvironmentVariables } from "@/registry/new-york/ui/environment-variables"
import { Redacted, Schema } from "effect"
import { Html } from "effect/ui/html"

// None of these is real.
const variables = [
  {
    name: "TIDES_API_KEY",
    value: Redacted.make("fake-key-for-the-demo"),
    required: true
  },
  {
    name: "DATABASE_URL",
    value: Redacted.make("postgres://demo:not-a-password@db.example/harbour"),
    required: true
  },
  { name: "MAIL_FROM", value: null, required: true },
  { name: "LOG_LEVEL", value: Redacted.make("debug") }
]

export const EnvironmentVariablesDemo = Html.component({
  name: "EnvironmentVariablesDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    EnvironmentVariables(h, {
      key: "variables",
      props: { variables, class: "max-w-lg" }
    })
})
