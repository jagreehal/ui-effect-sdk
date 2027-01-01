import { Icon } from "@/registry/new-york/lib/icon"
import {
  BellIcon,
  CreditCardIcon,
  LockIcon,
  UserIcon
} from "@/registry/new-york/lib/icons"
import {
  MotionHighlight,
  MotionHighlightBackground
} from "@/registry/new-york/ui/motion-highlight"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const MotionHighlightDemoMessage = UiSchema.TaggedEnum({
  ChoseRange: { range: Schema.String },
  ChoseSection: { section: Schema.String }
})

const ranges = ["Day", "Week", "Month", "All time"]

const sections = [
  { name: "Profile", detail: "Your name and picture", icon: UserIcon },
  { name: "Security", detail: "Passkeys and devices", icon: LockIcon },
  { name: "Billing", detail: "Plan and invoices", icon: CreditCardIcon },
  { name: "Alerts", detail: "What reaches you, and when", icon: BellIcon }
]

export const MotionHighlightDemo = Html.component({
  name: "MotionHighlightDemo",
  model: Schema.Struct({
    range: Schema.String,
    section: Schema.NullOr(Schema.String)
  }),
  message: MotionHighlightDemoMessage
}).make({
  init: () => ({ range: "Week", section: null }),
  update: {
    ChoseRange: ($, { range }) => $.evolve({ range: () => range }),
    ChoseSection: ($, { section }) => $.evolve({ section: () => section })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-lg flex-col items-center gap-6").children(
      MotionHighlight(h, {
        value: model.range,
        class: "bg-muted flex rounded-lg p-1"
      })
        .attrs({ role: "group", "aria-label": "Range" })
        .children(
          MotionHighlightBackground(h, {
            class: "bg-background dark:bg-input shadow-sm"
          }),
          ...ranges.map((range) =>
            h.button
              .key(range)
              .class(
                "text-muted-foreground aria-pressed:text-foreground focus-visible:ring-ring/50 rounded-md px-3 py-1 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 motion-reduce:transition-none"
              )
              .attrs({
                type: "button",
                "data-motion-item": range,
                "aria-pressed": model.range === range ? "true" : "false"
              })
              .on("click", MotionHighlightDemoMessage.ChoseRange({ range }))
              .children(range)
          )
        ),
      MotionHighlight(h, {
        value: model.section,
        hover: true,
        class: "grid w-full gap-1 sm:grid-cols-2"
      })
        .attrs({ role: "group", "aria-label": "Settings" })
        .children(
          MotionHighlightBackground(h, { class: "rounded-xl" }),
          ...sections.map(({ detail, icon, name }) =>
            h.button
              .key(name)
              .class(
                "focus-visible:ring-ring/50 flex items-start gap-3 rounded-xl p-4 text-start text-sm outline-none focus-visible:ring-3 [&_svg]:mt-0.5 [&_svg]:size-4"
              )
              .attrs({
                type: "button",
                "data-motion-item": name,
                "aria-pressed": model.section === name ? "true" : "false"
              })
              .on(
                "click",
                MotionHighlightDemoMessage.ChoseSection({ section: name })
              )
              .children(
                Icon(h, icon),
                h.span.children(
                  h.span.class("block font-medium").children(name),
                  h.span.class("text-muted-foreground block").children(detail)
                )
              )
          )
        ),
      h.output.class("text-muted-foreground text-sm").children(
        `${model.range}, ${model.section ?? "no section chosen"}`
      )
    )
})
