// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import { Icon } from "@/registry/new-york/lib/icon"
import { ChevronsUpDownIcon } from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/registry/new-york/ui/collapsible"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const CollapsibleDemoMessage = UiSchema.TaggedEnum({
  ToggledDetails: { open: Schema.Boolean }
})

const details = [
  ["Carrier", "Coastal Post"],
  ["Weight", "1.2 kg"],
  ["Left the depot", "Tuesday, 08:40"]
] as const

export const CollapsibleDemo = Html.component({
  name: "CollapsibleDemo",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: CollapsibleDemoMessage
}).make({
  init: () => ({ open: false }),
  update: {
    ToggledDetails: ($, { open }) => $.evolve({ open: () => open })
  },
  view: (h, model) => {
    const row = (name: string, value: string) =>
      h.div.key(name).class(
        "flex justify-between gap-4 rounded-lg border px-3 py-2"
      ).children(
        h.span.class("text-muted-foreground").children(name),
        h.span.class("font-medium").children(value)
      )

    return Collapsible(h)
      .class("flex w-full max-w-xs flex-col gap-2 text-sm")
      .pipe(
        Collapsible.open(
          model.open,
          (open) => CollapsibleDemoMessage.ToggledDetails({ open })
        )
      )
      .children(
        h.div.class("flex items-center justify-between ps-3").children(
          h.p.class("font-medium").children("Parcel 2071"),
          CollapsibleTrigger(h)(
            Button(h, { variant: "ghost", size: "icon" })
              .attr(
                "aria-label",
                model.open ? "Hide parcel details" : "Show parcel details"
              )
              .children(Icon(h, ChevronsUpDownIcon))
          )
        ),
        row("Status", "Out for delivery"),
        CollapsibleContent(h).children(
          h.div.class("flex flex-col gap-2").children(
            details.map(([name, value]) => row(name, value))
          )
        )
      )
  }
})
