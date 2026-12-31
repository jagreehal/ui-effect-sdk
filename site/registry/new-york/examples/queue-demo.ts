// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import { Button } from "@/registry/new-york/ui/button"
import { QueueSection } from "@/registry/new-york/ui/queue"
import { Trace } from "@/registry/new-york/ui/trace"
import { Effect, Schema, Stream } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const items = [
  { id: "schema", title: "Add a currency to each invoice" },
  { id: "picker", title: "Put a currency picker on the form" },
  { id: "totals", title: "Group the totals by currency" },
  { id: "export", title: "Write the currency to the CSV export" }
]

const answer =
  "Invoices take a currency now, and the totals and the export follow it."
    .split(" ")

const STEPS = items.length + answer.length

const QueueDemoMessage = UiSchema.TaggedEnum({
  ClickedReplay: {},
  ReachedStep: { step: Schema.Number },
  ToggledLine: { id: Schema.String, open: Schema.Boolean }
})

// `switch` cuts a replay short when another starts.
const Play = Command.make(
  "QueueDemo.Play",
  { stream: true, mode: "switch" },
  () =>
    Stream.range(1, STEPS).pipe(
      Stream.mapEffect((step) =>
        Effect.sleep(step <= items.length ? 900 : 30).pipe(
          Effect.as(QueueDemoMessage.ReachedStep({ step }))
        )
      )
    )
)

export const QueueDemo = Html.component({
  name: "QueueDemo",
  model: Schema.Struct({
    /** How much of the run has happened. */
    step: Schema.Number,
    /** The lines the reader opened or closed. The rest follow the run. */
    opened: Schema.Record(Schema.String, Schema.Boolean)
  }),
  message: QueueDemoMessage
}).make({
  init: () => ({ step: STEPS, opened: {} }),
  update: {
    ClickedReplay: ($) => $.set({ step: 0, opened: {} }).run(Play.make()),
    ReachedStep: ($, { step }) => $.evolve({ step: () => step }),
    ToggledLine: ($, { id, open }) =>
      $.evolve({ opened: (opened) => ({ ...opened, [id]: open }) })
  },
  view: (h, { opened, step }) => {
    const toggle = (id: string) => (open: boolean) =>
      QueueDemoMessage.ToggledLine({ id, open })

    const completed = items.slice(0, step)
    const todo = items.slice(step)

    return h.div.class("flex min-h-80 w-full max-w-sm flex-col gap-4 text-sm")
      .children(
        h.p.class("bg-muted ms-auto w-fit max-w-4/5 rounded-2xl px-3.5 py-2")
          .children("Let invoices use more than one currency."),
        Trace(h).children(
          todo.length > 0 &&
            QueueSection(h, {
              kind: "todo",
              items: todo,
              current: todo[0]?.id,
              open: opened["todo"] ?? true,
              onToggle: toggle("todo")
            }),
          completed.length > 0 &&
            QueueSection(h, {
              kind: "completed",
              items: completed,
              open: opened["completed"] ?? true,
              onToggle: toggle("completed")
            })
        ),
        step > items.length &&
          h.p.children(answer.slice(0, step - items.length).join(" ")),
        Button(h, {
          variant: "outline",
          size: "sm",
          class: "mt-auto self-start"
        })
          .on("click", QueueDemoMessage.ClickedReplay())
          .children("Replay")
      )
  }
})
