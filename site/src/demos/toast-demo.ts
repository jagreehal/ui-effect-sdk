import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToastRegion } from "ui-effect-sdk/toast"

export const entries = ["toast"]

const Message = UiSchema.TaggedEnum({
  PressedCreateEvent: {},
  UndidEvent: {},
  DismissedToast: {}
})

// Shows a toast on ui-sdk's shared toaster, and reports how it ended. The
// entry is loaded by then: the site imports it once hydration starts.
const ShowEventToast = Command.make(
  "site/ShowEventToast",
  { args: { title: Schema.String, description: Schema.String } },
  ({ description, title }) =>
    Effect.callback<typeof Message.Type>((resume) => {
      void import("@ui-sdk/web/toast").then(({ toast }) =>
        toast(title, {
          description,
          action: {
            label: "Undo",
            onAction: () => resume(Effect.succeed(Message.UndidEvent()))
          },
          onDismiss: () => resume(Effect.succeed(Message.DismissedToast()))
        })
      )
    })
)

export const Demo = Html.component({
  name: "ToastDemo",
  model: Schema.Struct({ events: Schema.Number, status: Schema.String }),
  message: Message
}).make({
  init: () => ({ events: 0, status: "no toast yet" }),
  update: {
    PressedCreateEvent: ($) =>
      $.evolve({
        events: (events) => events + 1,
        status: () => "toast showing"
      }).run(
        ShowEventToast.make({
          title: "Event created",
          description: "Friday, June 12 at 10:00 AM"
        })
      ),
    UndidEvent: ($) =>
      $.evolve({
        events: (events) => Math.max(events - 1, 0),
        status: () => "undone"
      }),
    DismissedToast: ($) => $.evolve({ status: () => "dismissed" })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.button
        .attr("type", "button")
        .on("click", Message.PressedCreateEvent())
        .children("Create event"),
      ToastRegion(h),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.events} ${
          model.events === 1 ? "event" : "events"
        }, last toast ${model.status}`
      )
    )
})
