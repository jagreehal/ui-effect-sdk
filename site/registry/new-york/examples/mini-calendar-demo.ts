import { MiniCalendar } from "@/registry/new-york/ui/mini-calendar"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const TODAY = "2026-03-11"

const dayName = (day: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC"
  }).format(Date.parse(day))

const MiniCalendarDemoMessage = UiSchema.TaggedEnum({
  PickedDelivery: { day: Schema.String }
})

export const MiniCalendarDemo = Html.component({
  name: "MiniCalendarDemo",
  model: Schema.Struct({ day: Schema.String, note: Schema.String }),
  message: MiniCalendarDemoMessage
}).make({
  init: () => ({
    day: "2026-03-12",
    note:
      "Today is Wednesday 11 March. We deliver from tomorrow, except on Sundays."
  }),
  update: {
    PickedDelivery: ($, { day }) => {
      // Refused: the van is out already, and it doesn't run on Sundays.
      if (day <= TODAY) {
        return $.evolve({
          note: () => "The earliest delivery is tomorrow, so the day was kept."
        })
      }

      if (new Date(day).getUTCDay() === 0) {
        return $.evolve({
          note: () => "We don't deliver on Sundays, so the day was kept."
        })
      }

      return $.evolve({
        day: () => day,
        note: () => `Arrives on ${dayName(day)}.`
      })
    }
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-4").children(
      MiniCalendar(h, {
        props: { label: "Delivery day", value: model.day, today: TODAY },
        onEmit: ({ day }) => MiniCalendarDemoMessage.PickedDelivery({ day })
      }),
      h.output.class(
        "text-muted-foreground min-h-10 max-w-sm text-center text-sm"
      ).children(model.note)
    )
})
