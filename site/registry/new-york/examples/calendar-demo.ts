// Register the elements once, at your app's entry point: import "@ui-sdk/web/calendar"
import {
  Calendar,
  CalendarDays,
  CalendarHeader,
  CalendarRoot
} from "@/registry/new-york/ui/calendar"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const TODAY = "2026-03-11"

const MAX_NIGHTS = 7

const Day = Schema.NullOr(Schema.String)

const Stay = Schema.NullOr(Schema.Tuple([Schema.String, Schema.String]))

const nights = (from: string, to: string) =>
  (Date.parse(to) - Date.parse(from)) / 86_400_000

const counted = (count: number) =>
  `${count} ${count === 1 ? "night" : "nights"}`

const CalendarDemoMessage = UiSchema.TaggedEnum({
  PickedDay: { day: Day },
  ShowedMonth: { month: Schema.String },
  PickedStay: { stay: Stay }
})

export const CalendarDemo = Html.component({
  name: "CalendarDemo",
  model: Schema.Struct({
    day: Day,
    month: Schema.String,
    stay: Stay,
    note: Schema.String
  }),
  message: CalendarDemoMessage
}).make({
  init: () => ({
    day: "2026-03-18",
    month: "2026-03",
    stay: ["2026-03-17", "2026-03-20"] as const,
    note:
      `Stays are ${MAX_NIGHTS} nights at most. Struck-through days are booked.`
  }),
  update: {
    PickedDay: ($, { day }) =>
      $.evolve({
        day: () => day,
        note: () => day === null ? "No visit." : `Visit on ${day}.`
      }),
    ShowedMonth: ($, { month }) => $.evolve({ month: () => month }),
    PickedStay: ($, { stay }) => {
      if (stay === null) {
        return $.evolve({ stay: () => null, note: () => "No stay." })
      }

      const count = nights(...stay)

      // Refused: a longer stay needs another kind of contract.
      return count > MAX_NIGHTS
        ? $.evolve({
          note: () =>
            `${
              counted(count)
            } is over the ${MAX_NIGHTS} night limit, so the stay was kept.`
        })
        : $.evolve({
          stay: () => stay,
          note: () => `${counted(count)}, ${stay[0]} to ${stay[1]}.`
        })
    }
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-4").children(
      h.div.class("flex flex-wrap items-start justify-center gap-4").children(
        CalendarRoot(h)
          .attrs({
            "aria-label": "Visit",
            locale: "en-US",
            today: TODAY,
            min: "2024-01-01",
            max: "2028-12-31"
          })
          .prop("unavailable", [
            { from: "2026-03-23", to: "2026-03-26" },
            { weekday: [0] }
          ])
          .pipe(
            Calendar.value(
              Day,
              model.day,
              (day) => CalendarDemoMessage.PickedDay({ day })
            ),
            Calendar.month(
              Schema.String,
              model.month,
              (month) => CalendarDemoMessage.ShowedMonth({ month })
            )
          )
          .children(CalendarHeader(h, { caption: "select" }), CalendarDays(h)),
        CalendarRoot(h)
          .attrs({
            "aria-label": "Stay",
            mode: "range",
            locale: "en-US",
            today: TODAY
          })
          .pipe(
            Calendar.value(
              Stay,
              model.stay,
              (stay) => CalendarDemoMessage.PickedStay({ stay })
            )
          )
          .children(CalendarHeader(h), CalendarDays(h))
      ),
      h.output.class("text-muted-foreground max-w-md text-center text-sm")
        .children(model.note)
    )
})
