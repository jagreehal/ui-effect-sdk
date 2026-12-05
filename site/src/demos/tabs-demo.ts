import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tabs, TabsList, TabsPanel, TabsTab } from "ui-effect-sdk/tabs"

export const entries = ["tabs"]

const tabs = [
  {
    value: "account",
    label: "Account",
    content:
      "Update your name, email address and profile photo. Your team sees changes right away."
  },
  {
    value: "password",
    label: "Password",
    content:
      "Choose a new password for hollis@example.com. You stay signed in on this device."
  }
]

const Message = UiSchema.TaggedEnum({
  ChoseTab: { tab: Schema.NullOr(Schema.String), source: Schema.String }
})

export const Demo = Html.component({
  name: "TabsDemo",
  model: Schema.Struct({
    tab: Schema.NullOr(Schema.String),
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ tab: "account", source: "none yet" }),
  update: {
    ChoseTab: ($, { tab, source }) =>
      $.evolve({ tab: () => tab, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Tabs(h)
        .pipe(
          Tabs.value(
            model.tab,
            (tab, { source }) => Message.ChoseTab({ tab, source })
          )
        )
        .children(
          TabsList(h).attr("aria-label", "Settings").children(
            ...tabs.map((tab) =>
              TabsTab(h).attr("value", tab.value).children(
                h.button.attr("type", "button").children(tab.label)
              )
            )
          ),
          ...tabs.map((tab) =>
            TabsPanel(h).attr("value", tab.value).children(tab.content)
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.tab ?? "none"}, last change from ${model.source}`
      )
    )
})
