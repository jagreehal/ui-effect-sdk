import { Badge } from "@/registry/new-york/ui/badge"
import { Card } from "@/registry/new-york/ui/card"
import {
  DataList,
  DataListItem,
  DataListLabel,
  DataListValue
} from "@/registry/new-york/ui/data-list"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

export const DataListDemo = Html.component({
  name: "DataListDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("grid w-full max-w-2xl gap-4 sm:grid-cols-[3fr_2fr]").children(
      Card(h, { class: "gap-1 px-4" }).children(
        h.h3.class("font-medium").children("Order 4021"),
        DataList(h, { class: "divide-y" }).children(
          DataListItem(h).children(
            DataListLabel(h).children("Customer"),
            DataListValue(h).children("Amara Okafor")
          ),
          DataListItem(h).children(
            DataListLabel(h).children("Status"),
            DataListValue(h).children(
              Badge(h, { variant: "secondary" }).children("Packed")
            )
          ),
          DataListItem(h).children(
            DataListLabel(h).children("Email"),
            DataListValue(h).children(
              h.a
                .class(
                  "focus-visible:ring-ring/50 rounded-sm underline underline-offset-4 outline-none focus-visible:ring-3"
                )
                .attr("href", "mailto:amara@example.com")
                .children("amara@example.com")
            )
          ),
          DataListItem(h).children(
            DataListLabel(h).children("Total"),
            DataListValue(h, { class: "tabular-nums" }).children("£184.50")
          )
        )
      ),
      Card(h, { class: "gap-1 px-4" }).children(
        h.h3.class("font-medium").children("Delivery"),
        DataList(h, { orientation: "vertical" }).children(
          DataListItem(h).children(
            DataListLabel(h).children("Address"),
            DataListValue(h).children("14 Quayside Row, Port Ellery")
          ),
          DataListItem(h).children(
            DataListLabel(h).children("Arrives"),
            DataListValue(h).children("Thursday, by 6 pm")
          ),
          DataListItem(h).children(
            DataListLabel(h).children("Note"),
            DataListValue(h).children("Leave it with the neighbour at 12.")
          )
        )
      )
    )
})
