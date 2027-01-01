// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import { Button } from "@/registry/new-york/ui/button"
import { Plan } from "@/registry/new-york/ui/plan"
import { Trace } from "@/registry/new-york/ui/trace"
import { Effect, Schema, Stream } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const steps = [
  "Add a time zone column",
  "Backfill it from each berth's port",
  "Show local times in the schedule",
  "Run the migration on staging"
]

const answer =
  "Every berth now shows its own local time. The migration ran on staging."
    .split(" ")

const STEPS = steps.length + answer.length

const PlanDemoMessage = UiSchema.TaggedEnum({
  ClickedReplay: {},
  ReachedStep: { step: Schema.Number },
  ToggledLine: { id: Schema.String, open: Schema.Boolean }
})

// `switch` cuts a replay short when another starts.
const Play = Command.make(
  "PlanDemo.Play",
  { stream: true, mode: "switch" },
  () =>
    Stream.range(1, STEPS).pipe(
      Stream.mapEffect((step) =>
        Effect.sleep(step <= steps.length ? 900 : 30).pipe(
          Effect.as(PlanDemoMessage.ReachedStep({ step }))
        )
      )
    )
)

export const PlanDemo = Html.component({
  name: "PlanDemo",
  model: Schema.Struct({
    /** How much of the run has happened. */
    step: Schema.Number,
    /** The lines the reader opened or closed. The rest follow the run. */
    opened: Schema.Record(Schema.String, Schema.Boolean)
  }),
  message: PlanDemoMessage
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
      PlanDemoMessage.ToggledLine({ id, open })

    return h.div.class("flex min-h-80 w-full max-w-sm flex-col gap-4 text-sm")
      .children(
        h.p.class("bg-muted ms-auto w-fit max-w-4/5 rounded-2xl px-3.5 py-2")
          .children("Show times in each port's own time zone."),
        Trace(h).children(
          Plan(h, {
            title: "local times",
            summary:
              "The column comes first, so the schedule never reads a berth without a zone.",
            steps,
            done: Math.min(step, steps.length),
            open: opened["plan"] ?? true,
            onToggle: toggle("plan")
          })
        ),
        step > steps.length &&
          h.p.children(answer.slice(0, step - steps.length).join(" ")),
        Button(h, {
          variant: "outline",
          size: "sm",
          class: "mt-auto self-start"
        })
          .on("click", PlanDemoMessage.ClickedReplay())
          .children("Replay")
      )
  }
})
