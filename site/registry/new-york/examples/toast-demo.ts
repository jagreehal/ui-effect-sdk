import { Button } from "@/registry/new-york/ui/button"
import {
  toast,
  Toaster,
  ToastProvider,
  updateToast
} from "@/registry/new-york/ui/toast"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const InboxMessage = UiSchema.TaggedEnum({
  ClickedNote: { type: Schema.String, title: Schema.String },
  ClickedArchive: { title: Schema.String },
  ClickedSend: {},
  SentReport: { id: Schema.String },
  FailedReport: { id: Schema.String }
})

const InboxEvents = UiSchema.TaggedEnum({
  Archived: { title: Schema.String }
})

// Stands in for the request. The radio is out of range every other time.
const SendReport = Command.make(
  "ToastDemo/SendReport",
  { args: { id: Schema.String, inRange: Schema.Boolean } },
  ({ id, inRange }) =>
    Effect.sleep("1500 millis").pipe(
      Effect.as(
        inRange
          ? InboxMessage.SentReport({ id })
          : InboxMessage.FailedReport({ id })
      )
    )
)

const notes = [
  { type: "success", title: "Position saved" },
  { type: "info", title: "High tide at 14:20" },
  { type: "warning", title: "Battery at 20%" },
  { type: "error", title: "Lost the GPS signal" }
]

// Below the provider, so its update can send toasts.
const Inbox = Html.component({
  name: "ToastDemoInbox",
  props: Schema.Struct({ letters: Schema.Array(Schema.String) }),
  model: Schema.Struct({ shown: Schema.Number, reports: Schema.Number }),
  message: InboxMessage,
  events: InboxEvents
}).make({
  init: () => ({ shown: 0, reports: 0 }),
  update: {
    ClickedNote: ($, { title, type }) =>
      $.evolve({ shown: (shown) => shown + 1 }).send(
        ToastProvider,
        toast({ id: `note-${$.model.shown}`, type, title })
      ),
    ClickedArchive: ($, { title }) =>
      $.emit(InboxEvents.Archived({ title })).send(
        ToastProvider,
        toast({ id: `archived-${title}`, title: `Archived “${title}”` })
      ),
    ClickedSend: ($) => {
      const id = `report-${$.model.reports}`

      return $.evolve({ reports: (reports) => reports + 1 })
        .run(SendReport.make({ id, inRange: $.model.reports % 2 === 0 }))
        .send(
          ToastProvider,
          toast({ id, type: "loading", title: "Sending the report…" })
        )
    },
    SentReport: ($, { id }) =>
      $.send(
        ToastProvider,
        updateToast({ id, type: "success", title: "The report was sent" })
      ),
    FailedReport: ($, { id }) =>
      $.send(
        ToastProvider,
        updateToast({
          id,
          type: "error",
          title: "The report wasn't sent",
          description: "The radio is out of range. Send it again."
        })
      )
  },
  view: (h) =>
    h.div.class("flex w-full max-w-sm flex-col gap-4 text-sm").children(
      h.div.class("flex flex-wrap justify-center gap-2").children(
        notes.map(({ title, type }) =>
          Button(h, { variant: "outline", size: "sm" })
            .key(type)
            .on("click", InboxMessage.ClickedNote({ title, type }))
            .children(`Show ${type}`)
        ),
        Button(h, { size: "sm" })
          .on("click", InboxMessage.ClickedSend())
          .children("Send report")
      ),
      h.ul.class("divide-y rounded-lg border").attr("aria-label", "Inbox")
        .children(
          h.props.letters.map((title) =>
            h.li.key(title).class("flex items-center gap-2 py-1.5 ps-3 pe-1.5")
              .children(
                h.span.class("flex-1").children(title),
                Button(h, { variant: "ghost", size: "sm" })
                  .attr("aria-label", `Archive ${title}`)
                  .on("click", InboxMessage.ClickedArchive({ title }))
                  .children("Archive")
              )
          ),
          h.props.letters.length === 0 &&
            h.li.class("text-muted-foreground p-3 text-center").children(
              "Nothing left to read."
            )
        )
    )
})

const letters = ["Mooring fees", "Crew for Sunday", "Lost: one red buoy"]

const ToastDemoMessage = UiSchema.TaggedEnum({
  ArchivedLetter: { title: Schema.String },
  ClickedUndo: { id: Schema.String }
})

export const ToastDemo = Html.component({
  name: "ToastDemo",
  model: Schema.Struct({ archived: Schema.Array(Schema.String) }),
  message: ToastDemoMessage
}).make({
  init: () => ({ archived: [] }),
  update: {
    ArchivedLetter: ($, { title }) =>
      $.evolve({ archived: (archived) => [...archived, title] }),
    // The letter goes back to where it was in the list.
    ClickedUndo: ($, { id }) =>
      $.evolve({
        archived: (archived) =>
          archived.filter((title) => `archived-${title}` !== id)
      })
  },
  view: (h, { archived }) =>
    ToastProvider(h, {
      view: (toasts) =>
        h.div.class("flex w-full justify-center").children(
          Inbox(h, {
            props: {
              letters: letters.filter((title) => !archived.includes(title))
            },
            onEmit: {
              Archived: ({ title }) =>
                ToastDemoMessage.ArchivedLetter({ title })
            }
          }),
          Toaster(h, toasts, {
            action: ({ id }) =>
              id.startsWith("archived-")
                ? {
                  label: "Undo",
                  onPress: ToastDemoMessage.ClickedUndo({ id })
                }
                : undefined
          })
        )
    })
})
