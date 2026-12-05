import { Icon } from "#site/lib/icon"
import { CheckIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle
} from "ui-effect-sdk/timeline"

export const entries = ["timeline"]

const steps = [
  {
    value: "placed",
    title: "Order placed",
    dateTime: "2026-11-01",
    time: "Nov 1",
    description: "We received your order."
  },
  {
    value: "shipped",
    title: "Shipped",
    dateTime: "2026-11-03",
    time: "Nov 3",
    description: "On its way with the carrier."
  },
  {
    value: "delivered",
    title: "Delivered",
    dateTime: "2026-11-05",
    time: "Nov 5",
    description: "Expected by Thursday."
  }
]

const Message = UiSchema.TaggedEnum({
  AdvancedOrder: {},
  ResetOrder: {}
})

const statusOf = (index: number, current: number): string => {
  if (index < current) {
    return "complete"
  }

  return index === current ? "current" : "upcoming"
}

export const Demo = Html.component({
  name: "TimelineDemo",
  model: Schema.Struct({ current: Schema.Number }),
  message: Message
}).make({
  init: () => ({ current: 1 }),
  update: {
    AdvancedOrder: ($) =>
      $.evolve({ current: (current) => Math.min(current + 1, steps.length) }),
    ResetOrder: ($) => $.evolve({ current: () => 0 })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .disabled(model.current >= steps.length)
          .on("click", Message.AdvancedOrder())
          .children("Next step"),
        h.button
          .attr("type", "button")
          .on("click", Message.ResetOrder())
          .children("Reset")
      ),
      Timeline(h).attr("aria-label", "Order status").children(
        ...steps.map((step, index) => {
          const status = statusOf(index, model.current)

          return TimelineItem(h)
            .key(step.value)
            .attr("value", step.value)
            .attr("status", status)
            .children(
              TimelineMarker(h)(
                status === "complete" ? Icon(h, CheckIcon) : null
              ),
              TimelineConnector(h),
              TimelineTitle(h)(step.title),
              TimelineTime(h)(
                h.time.attr("datetime", step.dateTime).children(step.time)
              ),
              TimelineDescription(h)(step.description)
            )
        })
      ),
      h.output.attr("data-slot", "output").children(
        `Model: current step ${steps[model.current]?.value ?? "none, all done"}`
      )
    )
})
