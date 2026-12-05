import { Icon } from "#site/lib/icon"
import { ChevronDownIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger
} from "ui-effect-sdk/collapsible"

export const entries = ["collapsible"]

const items = [
  { name: "Linen shirt", price: "$48.00" },
  { name: "Canvas tote", price: "$18.00" },
  { name: "Wool socks", price: "$18.00" }
]

const Message = UiSchema.TaggedEnum({
  ToggledOrder: { open: Schema.Boolean, source: Schema.String }
})

export const Demo = Html.component({
  name: "CollapsibleDemo",
  model: Schema.Struct({ open: Schema.Boolean, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, source: "none yet" }),
  update: {
    ToggledOrder: ($, { open, source }) =>
      $.evolve({ open: () => open, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Collapsible(h)
        .attr("data-variant", "card")
        .pipe(
          Collapsible.open(
            model.open,
            (open, { source }) => Message.ToggledOrder({ open, source })
          )
        )
        .children(
          CollapsibleTrigger(h)(
            h.button.attr("type", "button").children(
              h.span.attr("data-slot", "stack").children(
                h.span("Order #4189"),
                h.span.attr("data-slot", "hint").children("3 items, $84.00")
              ),
              Icon(h, ChevronDownIcon)
            )
          ),
          CollapsiblePanel(h)(
            ...items.map((item) =>
              h.div.attr("data-slot", "row").children(
                h.span(item.name),
                h.span(item.price)
              )
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${
          model.open ? "open" : "closed"
        }, last change from ${model.source}`
      )
    )
})
