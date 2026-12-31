// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import { Button } from "@/registry/new-york/ui/button"
import { Subagent } from "@/registry/new-york/ui/subagent"
import { Tool } from "@/registry/new-york/ui/tool"
import { Trace } from "@/registry/new-york/ui/trace"
import { Effect, Schema, Stream } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const calls = [
  {
    command: "rg -l sendReminder src",
    output: "src/jobs/reminders.ts\nsrc/routes/bookings.ts"
  },
  {
    command: "sed -n 18,20p src/jobs/reminders.ts",
    output: "for (const booking of due) {\n  await sendReminder(booking)\n}"
  },
  { command: "rg -c 'retry' src/jobs", output: "src/jobs/reminders.ts:2" }
]

const answer =
  "The job retries as a whole, so guests before the failure get a second reminder. Mark each booking once its email is sent."
    .split(" ")

const STEPS = (calls.length + 1) + answer.length

const SubagentDemoMessage = UiSchema.TaggedEnum({
  ClickedReplay: {},
  ReachedStep: { step: Schema.Number },
  ToggledLine: { id: Schema.String, open: Schema.Boolean }
})

// `switch` cuts a replay short when another starts.
const Play = Command.make(
  "SubagentDemo.Play",
  { stream: true, mode: "switch" },
  () =>
    Stream.range(1, STEPS).pipe(
      Stream.mapEffect((step) =>
        Effect.sleep(step <= (calls.length + 1) ? 800 : 30).pipe(
          Effect.as(SubagentDemoMessage.ReachedStep({ step }))
        )
      )
    )
)

export const SubagentDemo = Html.component({
  name: "SubagentDemo",
  model: Schema.Struct({
    /** How much of the run has happened. */
    step: Schema.Number,
    /** The lines the reader opened or closed. The rest follow the run. */
    opened: Schema.Record(Schema.String, Schema.Boolean)
  }),
  message: SubagentDemoMessage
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
      SubagentDemoMessage.ToggledLine({ id, open })

    const ended = step > calls.length

    return h.div.class("flex min-h-96 w-full max-w-sm flex-col gap-4 text-sm")
      .children(
        h.p.class("bg-muted ms-auto w-fit max-w-4/5 rounded-2xl px-3.5 py-2")
          .children("Why do some guests get two reminders?"),
        Trace(h).children(
          Subagent(
            h,
            {
              name: "research",
              state: ended ? "done" : "running",
              duration: ended ? "36s" : undefined,
              finding: ended
                ? "One failed email restarts the whole batch, and nothing records which were sent."
                : undefined,
              open: opened["run"] ?? true,
              onToggle: toggle("run")
            },
            ...calls.slice(0, step + 1).map(({ command, output }, index) =>
              h.div.key(command).children(
                Tool(h, {
                  command,
                  output,
                  state: index < step ? "done" : "running",
                  open: opened[command] ?? false,
                  onToggle: toggle(command)
                })
              )
            )
          )
        ),
        step > (calls.length + 1) &&
          h.p.children(answer.slice(0, step - (calls.length + 1)).join(" ")),
        Button(h, {
          variant: "outline",
          size: "sm",
          class: "mt-auto self-start"
        })
          .on("click", SubagentDemoMessage.ClickedReplay())
          .children("Replay")
      )
  }
})
