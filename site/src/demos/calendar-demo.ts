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

const Message = UiSchema.TaggedEnum({
  PickedDay: { day: Day, source: Schema.String },
  ShowedMonth: { month: Schema.String, source: Schema.String }
})

export const Demo = Html.component({
  name: "CalendarDemo",
  model: Schema.Struct({
    day: Day,
    month: Schema.String,
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ day: "2026-03-14", month: "2026-03", source: "none yet" }),
  update: {
    PickedDay: ($, { day, source }) =>
      $.evolve({ day: () => day, source: () => source }),
    ShowedMonth: ($, { month, source }) =>
      $.evolve({ month: () => month, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").attr("style", "align-items: center")
      .children(
        Calendar(h)
          .attr("aria-label", "Launch day")
          .pipe(
            Calendar.value(
              Day,
              model.day,
              (day, { source }) => Message.PickedDay({ day, source })
            ),
            Calendar.month(
              Schema.String,
              model.month,
              (month, { source }) => Message.ShowedMonth({ month, source })
            )
          )
          .children(
            h.div.attr("data-slot", "row").children(
              CalendarPrevious(h)(
                h.button
                  .attr("type", "button")
                  .attr("data-variant", "ghost")
                  .children(Icon(h, ChevronLeftIcon))
              ),
              CalendarHeading(h),
              CalendarNext(h)(
                h.button
                  .attr("type", "button")
                  .attr("data-variant", "ghost")
                  .children(Icon(h, ChevronRightIcon))
              )
            ),
            CalendarGrid(h)
          ),
        h.output.attr("data-slot", "output").children(
          `Model: ${
            model.day ?? "no day"
          } in ${model.month}, last change from ${model.source}`
        )
      )
})
