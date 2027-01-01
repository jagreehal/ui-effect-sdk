// Register the elements once, at your app's entry point: import "@ui-sdk/web/date-input"
import { DateInput, DateInputField } from "@/registry/new-york/ui/date-input"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Day = Schema.NullOr(Schema.String)

const DateInputDemoMessage = UiSchema.TaggedEnum({
  ChangedStart: { start: Day },
  ChangedEnd: { end: Day },
  ChangedReminder: { reminder: Day }
})

export const DateInputDemo = Html.component({
  name: "DateInputDemo",
  model: Schema.Struct({
    start: Day,
    end: Day,
    reminder: Day,
    note: Schema.String
  }),
  message: DateInputDemoMessage
}).make({
  init: () => ({
    start: "2026-03-16",
    end: "2026-04-03",
    reminder: null,
    note: "The contract has to end after it starts."
  }),
  update: {
    // Refused: a contract can't start after it ends.
    ChangedStart: ($, { start }) =>
      start !== null && $.model.end !== null && start >= $.model.end
        ? $.evolve({
          note: () => `${start} isn't before the end, so the start was kept.`
        })
        : $.evolve({
          start: () => start,
          note: () => `Starts ${start ?? "on no date yet"}.`
        }),
    // Refused: nor end before it starts.
    ChangedEnd: ($, { end }) =>
      end !== null && $.model.start !== null && end <= $.model.start
        ? $.evolve({
          note: () => `${end} isn't after the start, so the end was kept.`
        })
        : $.evolve({
          end: () => end,
          note: () => `Ends ${end ?? "on no date yet"}.`
        }),
    ChangedReminder: ($, { reminder }) =>
      $.evolve({
        reminder: () => reminder,
        note: () =>
          reminder === null ? "No reminder." : `Reminder at ${reminder}.`
      })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-sm flex-col gap-4").children(
      h.div.class("flex flex-col gap-1.5").children(
        h.p.class("text-sm font-medium").children("Contract"),
        h.div.class("flex flex-wrap items-center gap-2").children(
          DateInputField(h)
            .attrs({ "aria-label": "Contract start", locale: "en-US" })
            .pipe(
              DateInput.value(
                model.start,
                (start) => DateInputDemoMessage.ChangedStart({ start })
              )
            ),
          h.span.class("text-muted-foreground").attr("aria-hidden", "true")
            .children("–"),
          DateInputField(h)
            .attrs({ "aria-label": "Contract end", locale: "en-US" })
            .pipe(
              DateInput.value(
                model.end,
                (end) => DateInputDemoMessage.ChangedEnd({ end })
              )
            )
        )
      ),
      h.div.class("flex flex-col gap-1.5").children(
        h.p.class("text-sm font-medium").children("Reminder, in German"),
        DateInputField(h)
          .attrs({
            "aria-label": "Reminder",
            locale: "de-DE",
            granularity: "minute"
          })
          .pipe(
            DateInput.value(
              model.reminder,
              (reminder) => DateInputDemoMessage.ChangedReminder({ reminder })
            )
          )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
