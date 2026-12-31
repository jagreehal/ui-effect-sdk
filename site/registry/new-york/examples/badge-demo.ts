import { Icon } from "@/registry/new-york/lib/icon"
import { ArrowUpRightIcon, BadgeCheckIcon } from "@/registry/new-york/lib/icons"
import { Badge, badgeVariants } from "@/registry/new-york/ui/badge"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

export const BadgeDemo = Html.component({
  name: "BadgeDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-col items-center gap-3").children(
      h.div.class("flex flex-wrap justify-center gap-2").children(
        Badge(h).children("Shipped"),
        Badge(h, { variant: "secondary" }).children("Draft"),
        Badge(h, { variant: "destructive" }).children("Overdue"),
        Badge(h, { variant: "outline" }).children("Archived")
      ),
      h.div.class("flex flex-wrap justify-center gap-2").children(
        Badge(h, { variant: "secondary" }).children(
          Icon(h, BadgeCheckIcon),
          "Verified"
        ),
        Badge(h, { class: "min-w-5 px-1 tabular-nums" }).children("8"),
        h.a.class(badgeVariants({ variant: "outline" }))
          .attr("href", "#installation")
          .children("Install", Icon(h, ArrowUpRightIcon))
      )
    )
})
