// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import { Button } from "@/registry/new-york/ui/button"
import { StackTrace } from "@/registry/new-york/ui/stack-trace"
import { Tool } from "@/registry/new-york/ui/tool"
import { Trace } from "@/registry/new-york/ui/trace"
import { Effect, Schema, Stream } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const stack = `RangeError: Invalid time zone specified: Europe/Bristol
    at new DateTimeFormat (<anonymous>)
    at formatArrival (/app/src/arrivals.ts:42:18)
    at /app/src/board.ts:17:9
    at Array.map (<anonymous>)
    at renderBoard (/app/src/board.ts:16:21)
    at Layer.handle (/app/node_modules/router/lib/layer.js:95:5)
    at process.processTicksAndRejections (node:internal/process/task_queues:105:5)`

const migrate = "pnpm db:migrate"

const answer =
  "The migration ran, then the board failed in formatArrival. Europe/Bristol isn't a time zone; that port should use Europe/London."
    .split(" ")

const STEPS = 2 + answer.length

const StackTraceDemoMessage = UiSchema.TaggedEnum({
  ClickedReplay: {},
  ReachedStep: { step: Schema.Number },
  ToggledLine: { id: Schema.String, open: Schema.Boolean }
})

// `switch` cuts a replay short when another starts.
const Play = Command.make(
  "StackTraceDemo.Play",
  { stream: true, mode: "switch" },
  () =>
    Stream.range(1, STEPS).pipe(
      Stream.mapEffect((step) =>
        Effect.sleep(step <= 2 ? 900 : 30).pipe(
          Effect.as(StackTraceDemoMessage.ReachedStep({ step }))
        )
      )
    )
)

export const StackTraceDemo = Html.component({
  name: "StackTraceDemo",
  model: Schema.Struct({
    /** How much of the run has happened. */
    step: Schema.Number,
    /** The lines the reader opened or closed. The rest follow the run. */
    opened: Schema.Record(Schema.String, Schema.Boolean)
  }),
  message: StackTraceDemoMessage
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
      StackTraceDemoMessage.ToggledLine({ id, open })

    return h.div.class("flex min-h-80 w-full max-w-sm flex-col gap-4 text-sm")
      .children(
        h.p.class("bg-muted ms-auto w-fit max-w-4/5 rounded-2xl px-3.5 py-2")
          .children("Migrate the database and render the board."),
        Trace(h).children(
          h.div.key("migrate").children(
            Tool(h, {
              command: migrate,
              state: step > 0 ? "done" : "running",
              output: "Applied 0014_add_time_zone",
              open: opened["migrate"] ?? false,
              onToggle: toggle("migrate")
            })
          ),
          step === 1 &&
            h.div.key("running").children(
              Tool(h, {
                command: "pnpm board",
                state: "running",
                open: false,
                onToggle: toggle("board")
              })
            ),
          step > 1 &&
            h.div.key("board").children(
              StackTrace(h, {
                stack,
                open: opened["board"] ?? true,
                onToggle: toggle("board"),
                othersOpen: opened["others"] ?? false,
                onToggleOthers: toggle("others")
              })
            )
        ),
        step > 2 &&
          h.p.children(answer.slice(0, step - 2).join(" ")),
        Button(h, {
          variant: "outline",
          size: "sm",
          class: "mt-auto self-start"
        })
          .on("click", StackTraceDemoMessage.ClickedReplay())
          .children("Replay")
      )
  }
})
