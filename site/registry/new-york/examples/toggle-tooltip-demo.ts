// Register the elements once, at your app's entry point: import "@ui-sdk/web/tooltip"
import { Icon } from "@/registry/new-york/lib/icon"
import { InfoIcon } from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  ToggleTooltip,
  ToggleTooltipContent,
  ToggleTooltipTrigger
} from "@/registry/new-york/ui/toggle-tooltip"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

const rows = [
  {
    name: "Harbour fee",
    amount: "€12.00",
    note: "Paid once a day, however often you leave and come back."
  },
  {
    name: "Shore power",
    amount: "€4.50",
    note: "Measured at your berth and billed when you cast off."
  }
]

export const ToggleTooltipDemo = Html.component({
  name: "ToggleTooltipDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.ul.class("w-full max-w-xs divide-y rounded-lg border text-sm").children(
      rows.map(({ amount, name, note }) =>
        h.li.key(name).class("flex items-center gap-1 py-2 ps-3 pe-3").children(
          name,
          ToggleTooltip(h).children(
            ToggleTooltipTrigger(h)(
              Button(h, { variant: "ghost", size: "icon-sm" })
                .attr("aria-label", `About ${name.toLowerCase()}`)
                .children(Icon(h, InfoIcon))
            ),
            ToggleTooltipContent(h, { class: "max-w-56", text: note })
          ),
          h.span.class("ms-auto tabular-nums").children(amount)
        )
      )
    )
})
