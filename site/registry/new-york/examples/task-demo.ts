// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import { Button } from "@/registry/new-york/ui/button"
import { Task, TaskFile, TaskStep } from "@/registry/new-york/ui/task"
import { Trace } from "@/registry/new-york/ui/trace"
import { Effect, Schema, Stream } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const tasks = [
  {
    id: "find",
    running: "Finding the footer",
    done: "Found the footer",
    steps: [["Searched for ", "contact@"], ["Read ", "Footer.ts"]]
  },
  {
    id: "edit",
    running: "Updating the links",
    done: "Updated the links",
    steps: [
      ["Edited ", "Footer.ts"],
      ["Edited ", "links.json"],
      ["Checked ", "Footer.test.ts"]
    ]
  }
] as const

const WORK = tasks.reduce((sum, { steps }) => sum + steps.length, 0)

/** Each task with how many of its steps are taken after `step` of them. */
const progress = (step: number) =>
  tasks.map((task, index) => {
    const before = tasks.slice(0, index).reduce(
      (sum, { steps }) => sum + steps.length,
      0
    )

    return { ...task, started: step >= before, taken: step - before }
  })

const answer = "The footer now links to the status page, and its test passes."
  .split(" ")

const STEPS = WORK + answer.length

const TaskDemoMessage = UiSchema.TaggedEnum({
  ClickedReplay: {},
  ReachedStep: { step: Schema.Number },
  ToggledLine: { id: Schema.String, open: Schema.Boolean }
})

// `switch` cuts a replay short when another starts.
const Play = Command.make(
  "TaskDemo.Play",
  { stream: true, mode: "switch" },
  () =>
    Stream.range(1, STEPS).pipe(
      Stream.mapEffect((step) =>
        Effect.sleep(step <= WORK ? 600 : 30).pipe(
          Effect.as(TaskDemoMessage.ReachedStep({ step }))
        )
      )
    )
)

export const TaskDemo = Html.component({
  name: "TaskDemo",
  model: Schema.Struct({
    /** How much of the run has happened. */
    step: Schema.Number,
    /** The lines the reader opened or closed. The rest follow the run. */
    opened: Schema.Record(Schema.String, Schema.Boolean)
  }),
  message: TaskDemoMessage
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
      TaskDemoMessage.ToggledLine({ id, open })

    return h.div.class("flex min-h-72 w-full max-w-sm flex-col gap-4 text-sm")
      .children(
        h.p.class("bg-muted ms-auto w-fit max-w-4/5 rounded-2xl px-3.5 py-2")
          .children("Link the status page in the footer."),
        Trace(h).children(
          progress(step).filter(({ started }) => started).map(
            ({ done, id, running, steps, taken }) => {
              const ended = taken >= steps.length

              return h.div.key(id).children(
                Task(
                  h,
                  {
                    status: ended ? "done" : "running",
                    title: ended ? done : running,
                    open: opened[id] ?? !ended,
                    onToggle: toggle(id)
                  },
                  ...steps.slice(0, Math.max(0, taken)).map(([verb, file]) =>
                    TaskStep(h).key(file).children(
                      verb,
                      TaskFile(h).children(file)
                    )
                  )
                )
              )
            }
          )
        ),
        step > WORK &&
          h.p.children(answer.slice(0, step - WORK).join(" ")),
        Button(h, {
          variant: "outline",
          size: "sm",
          class: "mt-auto self-start"
        })
          .on("click", TaskDemoMessage.ClickedReplay())
          .children("Replay")
      )
  }
})
