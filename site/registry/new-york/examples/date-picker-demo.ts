// Register the elements once, at your app's entry point: import "@ui-sdk/web/date-picker"
import {
  DatePicker,
  DatePickerButton,
  DatePickerPanel,
  DatePickerPreset,
  DatePickerRoot
} from "@/registry/new-york/ui/date-picker"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const TODAY = "2026-10-14"

const Day = Schema.NullOr(Schema.String)

const longDate = (day: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" })
    .format(Date.parse(day))

const DatePickerDemoMessage = UiSchema.TaggedEnum({
  PickedDue: { due: Day },
  ToggledDue: { open: Schema.Boolean },
  PickedBirthday: { birthday: Day },
  ToggledBirthday: { open: Schema.Boolean }
})

export const DatePickerDemo = Html.component({
  name: "DatePickerDemo",
  model: Schema.Struct({
    due: Day,
    birthday: Day,
    open: Schema.Literals(["none", "due", "birthday"]),
    note: Schema.String
  }),
  message: DatePickerDemoMessage
}).make({
  init: () => ({
    due: null,
    birthday: null,
    open: "none",
    note: "Today is 14 October 2026. A due date can't be in the past."
  }),
  update: {
    PickedDue: ($, { due }) =>
      // Refused, and the calendar stays open for another try.
      due !== null && due < TODAY
        ? $.evolve({
          note: () => `${longDate(due)} has passed, so pick a later day.`
        })
        : $.evolve({
          due: () => due,
          open: () => "none" as const,
          note: () => due === null ? "No due date." : `Due ${longDate(due)}.`
        }),
    ToggledDue: ($, { open }) =>
      $.evolve({ open: () => open ? "due" as const : "none" as const }),
    PickedBirthday: ($, { birthday }) =>
      $.evolve({
        birthday: () => birthday,
        open: () => "none" as const,
        note: () =>
          birthday === null ? "No birthday." : `Born ${longDate(birthday)}.`
      }),
    ToggledBirthday: ($, { open }) =>
      $.evolve({ open: () => open ? "birthday" as const : "none" as const })
  },
  view: (h, model) =>
    h.div.class("flex min-h-80 w-full max-w-64 flex-col gap-4").children(
      h.div.class("flex flex-col gap-1.5").children(
        h.p.class("text-sm font-medium").children("Due date"),
        DatePickerRoot(h)
          .attrs({ locale: "en-GB", today: TODAY })
          .pipe(
            DatePicker.value(
              Day,
              model.due,
              (due) => DatePickerDemoMessage.PickedDue({ due })
            ),
            DatePicker.open(
              model.open === "due",
              (open) => DatePickerDemoMessage.ToggledDue({ open })
            )
          )
          .children(
            DatePickerButton(h, {
              label: "Due date",
              text: model.due === null ? undefined : longDate(model.due)
            }),
            DatePickerPanel(
              h,
              {},
              h.div.class("flex gap-1.5 border-t pt-2").children(
                DatePickerPreset(h, { value: "2026-10-15", text: "Tomorrow" }),
                DatePickerPreset(h, { value: "2026-10-21", text: "In a week" })
              )
            )
          )
      ),
      h.div.class("flex flex-col gap-1.5").children(
        h.p.class("text-sm font-medium").children("Date of birth"),
        DatePickerRoot(h)
          .attrs({
            locale: "en-GB",
            today: TODAY,
            min: "1920-01-01",
            max: TODAY
          })
          .pipe(
            DatePicker.value(
              Day,
              model.birthday,
              (birthday) => DatePickerDemoMessage.PickedBirthday({ birthday })
            ),
            DatePicker.open(
              model.open === "birthday",
              (open) => DatePickerDemoMessage.ToggledBirthday({ open })
            )
          )
          .children(
            DatePickerButton(h, {
              label: "Date of birth",
              text: model.birthday === null
                ? undefined
                : longDate(model.birthday)
            }),
            DatePickerPanel(h, { caption: "select" })
          )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
