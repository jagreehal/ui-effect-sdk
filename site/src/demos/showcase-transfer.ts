import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { ProjectTeam } from "../../../example/src/ProjectTeam.ts"

export const entries = ["transfer-list"]

/** The example's transfer list: a widget an agent built, which ui-sdk doesn't ship. */
export const Demo = Html.component({
  name: "ShowcaseTransfer",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").class("w-full").children(
      h.div.class("flex flex-col gap-1").children(
        h.h3.class("text-base font-semibold").children("Project team"),
        h.p.class("text-muted-foreground text-sm").children(
          "ui-sdk has no transfer list. A coding agent built this one from the skill's recipe."
        )
      ),
      ProjectTeam(h, {})
    )
})
