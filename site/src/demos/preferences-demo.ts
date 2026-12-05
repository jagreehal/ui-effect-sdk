import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "ui-effect-sdk/button"
import { Preferences } from "ui-effect-sdk/preferences"

export const entries = ["preferences", "button"]

const View = Schema.Literals(["list", "grid"])

const files = [
  { name: "Q3 roadmap.pdf", detail: "2.4 MB" },
  { name: "Launch checklist.md", detail: "12 KB" },
  { name: "Offsite photos", detail: "24 items" },
  { name: "Brand assets.zip", detail: "18 MB" }
]

const Message = UiSchema.TaggedEnum({
  ChoseView: { view: View }
})

// The Model writes data-view itself, so <ui-preferences> gets no preference
// objects: the attribute it would keep in sync comes from the render.
export const Demo = Html.component({
  name: "PreferencesDemo",
  model: Schema.Struct({ view: View }),
  message: Message
}).make({
  init: () => ({ view: "list" as const }),
  update: {
    ChoseView: ($, { view }) => $.evolve({ view: () => view })
  },
  view: (h, model) =>
    Preferences(h).attr("data-view", model.view).children(
      h.div.attr("data-slot", "stack").class("w-80 max-w-full items-stretch")
        .children(
          h.div
            .attr("data-slot", "controls")
            .attr("role", "group")
            .attr("aria-label", "View")
            .children(
              ...View.literals.map((view) =>
                Button(h)(
                  h.button
                    .attr("type", "button")
                    .attr(
                      "aria-pressed",
                      model.view === view ? "true" : "false"
                    )
                    .on("click", Message.ChoseView({ view }))
                    .children(view === "list" ? "List" : "Grid")
                )
              )
            ),
          h.ul.attr("data-slot", "files").attr("aria-label", "Files").children(
            ...files.map((file) =>
              h.li(
                h.span(file.name),
                h.span.attr("data-slot", "hint").children(file.detail)
              )
            )
          ),
          h.output.attr("data-slot", "output").children(
            `Model: view ${model.view}`
          )
        )
    )
})
