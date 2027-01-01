import { Button } from "@/registry/new-york/ui/button"
import { Card } from "@/registry/new-york/ui/card"
import { RelativeTime } from "@/registry/new-york/ui/relative-time"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const zones = [
  { code: "SFO", city: "San Francisco", zone: "America/Los_Angeles" },
  { code: "LON", city: "London", zone: "Europe/London" },
  { code: "NBO", city: "Nairobi", zone: "Africa/Nairobi" },
  { code: "TYO", city: "Tokyo", zone: "Asia/Tokyo" }
]

const RelativeTimeDemoMessage = UiSchema.TaggedEnum({ ToggledCycle: {} })

export const RelativeTimeDemo = Html.component({
  name: "RelativeTimeDemo",
  model: Schema.Struct({ hourCycle: Schema.Literals(["h12", "h23"]) }),
  message: RelativeTimeDemoMessage
}).make({
  init: () => ({ hourCycle: "h12" }),
  update: ($) =>
    $.evolve({ hourCycle: (cycle) => cycle === "h12" ? "h23" : "h12" }),
  view: (h, model) =>
    h.div.class("flex w-full max-w-sm flex-col gap-4").children(
      Card(h, { class: "gap-3 px-4" }).children(
        h.div.class("flex items-center justify-between").children(
          h.h3.class("font-medium").children("Our offices now"),
          Button(h, { variant: "outline", size: "sm", class: "min-w-18" })
            .on("click", RelativeTimeDemoMessage.ToggledCycle())
            .children(model.hourCycle === "h12" ? "24-hour" : "12-hour")
        ),
        RelativeTime(h, {
          key: "now",
          props: { zones, hourCycle: model.hourCycle }
        })
      ),
      Card(h, { class: "gap-3 px-4" }).children(
        h.h3.class("font-medium").children("Launch call"),
        RelativeTime(h, {
          key: "launch",
          props: {
            zones,
            hourCycle: model.hourCycle,
            value: Date.UTC(2026, 8, 17, 15, 30)
          }
        })
      )
    )
})
