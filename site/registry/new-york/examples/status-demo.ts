import { Badge } from "@/registry/new-york/ui/badge"
import { Status } from "@/registry/new-york/ui/status"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

const services = [
  { name: "Website", state: "Up", variant: "success" },
  { name: "Search index", state: "Rebuilding", variant: "info" },
  { name: "Email", state: "Slow", variant: "warning" },
  { name: "Image resizer", state: "Down", variant: "destructive" },
  { name: "Old API", state: "Retired", variant: "default" }
] as const

export const StatusDemo = Html.component({
  name: "StatusDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex w-full max-w-xs flex-col gap-6").children(
      h.ul.class("divide-y rounded-xl border text-sm").children(
        services.map(({ name, state, variant }) =>
          h.li.key(name).class("flex items-center gap-2.5 px-3 py-2.5")
            .children(
              Status(h, { variant }),
              name,
              h.span.class("text-muted-foreground ms-auto").children(state)
            )
        )
      ),
      h.div.class("flex items-center justify-center gap-4").children(
        h.span.class("flex items-center gap-1.5 text-xs").children(
          Status(h, { size: "sm", variant: "success" }),
          "Small"
        ),
        h.span.class("flex items-center gap-1.5 text-sm").children(
          Status(h, { variant: "success" }),
          "Medium"
        ),
        h.span.class("flex items-center gap-1.5 text-base").children(
          Status(h, { size: "lg", variant: "success" }),
          "Large"
        ),
        Badge(h, { variant: "outline" }).children(
          Status(h, { size: "sm", variant: "warning", class: "ring-0" }),
          "Away"
        )
      )
    )
})
