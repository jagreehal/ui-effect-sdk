import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { Separator } from "ui-effect-sdk/separator"

export const entries = ["separator"]

export const Demo = Html.component({
  name: "SeparatorDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "stack").children(
        h.h3("Hollis Grant"),
        h.p.attr("data-slot", "hint").children("hollis@example.com")
      ),
      Separator(h),
      h.p(
        "Designs the billing and onboarding flows, and reviews every new pricing page."
      )
    )
})
