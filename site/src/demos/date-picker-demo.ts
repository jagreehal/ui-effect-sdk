import { Icon } from "#site/lib/icon"
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekdays,
  CalendarWeeks
} from "ui-effect-sdk/calendar"
import {
  DatePicker,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerTrigger
} from "ui-effect-sdk/date-picker"

export const entries = ["date-picker"]

const Due = Schema.NullOr(Schema.String)

const Message = UiSchema.TaggedEnum({
  PickedDueDate: { due: Due, reason: Schema.String, source: Schema.String },
  ToggledCalendar: { open: Schema.Boolean }
})

export const Demo = Html.component({
  name: "DatePickerDemo",
  model: Schema.Struct({
    due: Due,
    open: Schema.Boolean,
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ due: "2026-10-16", open: false, source: "none yet" }),
  update: {
    // Picking a day closes the calendar. ui-sdk only closes it for a change it
    // made itself, and here update makes every change.
    PickedDueDate: ($, { due, reason, source }) =>
      $.evolve({
        due: () => due,
        open: (open) => reason === "item-press" ? false : open,
        source: () => source
      }),
    ToggledCalendar: ($, { open }) => $.evolve({ open: () => open })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      DatePicker(h)
        .attrs({ locale: "en-US", today: "2026-10-12" })
        .pipe(
          DatePicker.value(
            Due,
            model.due,
            (due, { reason, source }) =>
              Message.PickedDueDate({ due, reason, source })
          ),
          DatePicker.open(
            model.open,
            (open) => Message.ToggledCalendar({ open })
          )
        )
        .children(
          h.div.attr("data-slot", "row").children(
            // ui-sdk's CSS finds the field row by a direct child with this slot.
            DatePickerInput(h).attr("data-slot", "date-picker-input").children(
              h.input.attr("aria-label", "Due date")
            ),
            DatePickerTrigger(h)(
              h.button.attrs({
                type: "button",
                "data-variant": "ghost",
                "aria-label": "Choose due date"
              }).children(
                Icon(h, CalendarIcon)
              )
            )
          ),
          DatePickerHint(h),
          DatePickerContent(h).attr("hidden", "").children(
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
            CalendarGrid(h)(CalendarWeekdays(h), CalendarWeeks(h))
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.due ?? "no date"}, ${
          model.open ? "open" : "closed"
        }, from ${model.source}`
      )
    )
})
