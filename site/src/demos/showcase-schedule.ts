import { Icon } from "#site/lib/icon"
import { ChevronLeftIcon, ChevronRightIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Calendar,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious
} from "ui-effect-sdk/calendar"

export const entries = ["calendar"]

const Day = Schema.NullOr(Schema.String)

const HOLIDAYS = new Set(["2026-12-25", "2026-12-26", "2027-01-01"])

const Message = UiSchema.TaggedEnum({
  PickedDay: { day: Day },
  ShowedMonth: { month: Schema.String }
})

export const Demo = Html.component({
  name: "ShowcaseSchedule",
  model: Schema.Struct({
    day: Day,
    month: Schema.String,
    refused: Schema.NullOr(Schema.String)
  }),
  message: Message
}).make({
  init: () => ({ day: "2026-12-14", month: "2026-12", refused: null }),
  update: {
    // Refused: the office is closed on holidays.
    PickedDay: ($, { day }) =>
      day !== null && HOLIDAYS.has(day)
        ? $.evolve({ refused: () => day })
        : $.evolve({ day: () => day, refused: () => null }),
    ShowedMonth: ($, { month }) => $.evolve({ month: () => month })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").class("w-full").children(
      h.div.class("flex flex-col gap-1").children(
        h.h3.class("text-base font-semibold").children("Book a session"),
        h.p.class("text-muted-foreground text-sm").children(
          "Holidays are refused in update."
        )
      ),
      Calendar(h)
        .attr("aria-label", "Session day")
        .pipe(
          Calendar.value(Day, model.day, (day) => Message.PickedDay({ day })),
          Calendar.month(
            Schema.String,
            model.month,
            (month) => Message.ShowedMonth({ month })
          )
        )
        .children(
          h.div.attr("data-slot", "row").children(
            CalendarPrevious(h)(
              h.button.attrs({ type: "button", "data-variant": "ghost" })
                .children(Icon(h, ChevronLeftIcon))
            ),
            CalendarHeading(h),
            CalendarNext(h)(
              h.button.attrs({ type: "button", "data-variant": "ghost" })
                .children(Icon(h, ChevronRightIcon))
            )
          ),
          CalendarGrid(h)
        ),
      h.output.attr("data-slot", "output").children(
        model.refused === null
          ? `Booked: ${model.day ?? "no day"}`
          : `Refused ${model.refused}: a holiday`
      )
    )
})
