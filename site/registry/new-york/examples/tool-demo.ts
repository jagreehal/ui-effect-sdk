// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import { Button } from "@/registry/new-york/ui/button"
import { Tool } from "@/registry/new-york/ui/tool"
import { Trace } from "@/registry/new-york/ui/trace"
import { Effect, Schema, Stream } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const calls = [
  {
    command: "docker --version",
    state: "done",
    output: "Docker version 29.1.3"
  },
  {
    command: "psql --version",
    state: "failed",
    output: "command not found: psql"
  },
  { command: "mkdir -p data", state: "done", output: "" },
  // Denied: the agent may read, not install.
  { command: "brew install postgresql", state: "denied", output: undefined }
] as const

const answer =
  "Docker is installed, but psql isn't. You turned down the install, so I left it at that."
    .split(" ")

const STEPS = calls.length + answer.length

const ToolDemoMessage = UiSchema.TaggedEnum({
  ClickedReplay: {},
  ReachedStep: { step: Schema.Number },
  ToggledLine: { id: Schema.String, open: Schema.Boolean }
})

// `switch` cuts a replay short when another starts.
const Play = Command.make(
  "ToolDemo.Play",
  { stream: true, mode: "switch" },
  () =>
    Stream.range(1, STEPS).pipe(
      Stream.mapEffect((step) =>
        Effect.sleep(step <= calls.length ? 900 : 30).pipe(
          Effect.as(ToolDemoMessage.ReachedStep({ step }))
        )
      )
    )
)

export const ToolDemo = Html.component({
  name: "ToolDemo",
  model: Schema.Struct({
    /** How much of the run has happened. */
    step: Schema.Number,
    /** The lines the reader opened or closed. The rest follow the run. */
    opened: Schema.Record(Schema.String, Schema.Boolean)
  }),
  message: ToolDemoMessage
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
      ToolDemoMessage.ToggledLine({ id, open })

    return h.div.class("flex min-h-72 w-full max-w-sm flex-col gap-4 text-sm")
      .children(
        h.p.class("bg-muted ms-auto w-fit max-w-4/5 rounded-2xl px-3.5 py-2")
          .children("Can this machine run the database?"),
        Trace(h).children(
          calls.slice(0, step + 1).map(({ command, output, state }, index) =>
            h.div.key(command).children(
              Tool(h, {
                command,
                output,
                state: index < step ? state : "running",
                open: opened[command] ?? state === "failed",
                onToggle: toggle(command)
              })
            )
          )
        ),
        step > calls.length &&
          h.p.children(answer.slice(0, step - calls.length).join(" ")),
        Button(h, {
          variant: "outline",
          size: "sm",
          class: "mt-auto self-start"
        })
          .on("click", ToolDemoMessage.ClickedReplay())
          .children("Replay")
      )
  }
})
