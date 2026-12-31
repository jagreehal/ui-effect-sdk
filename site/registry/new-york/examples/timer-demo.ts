import { Button } from "@/registry/new-york/ui/button"
import { Card } from "@/registry/new-york/ui/card"
import {
  Timer,
  TimerDisplay,
  TimerReset,
  TimerStatus,
  TimerToggle
} from "@/registry/new-york/ui/timer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const lengths = [
  { label: "3 sec", ms: 3000 },
  { label: "5 min", ms: 300_000 },
  { label: "25 min", ms: 1_500_000 }
]

const notes = {
  Idle: "Pick a length, then press Start.",
  Running: "Focusing.",
  Paused: "Paused.",
  Finished: "Time's up. Take a break."
}

const TimerDemoMessage = UiSchema.TaggedEnum({
  ChangedStatus: { status: TimerStatus },
  ChoseLength: { ms: Schema.Number }
})

export const TimerDemo = Html.component({
  name: "TimerDemo",
  model: Schema.Struct({
    length: Schema.Number,
    // A new one gets a new timer, so a finished round doesn't linger.
    round: Schema.Number,
    status: TimerStatus,
    note: Schema.String
  }),
  message: TimerDemoMessage
}).make({
  init: () => ({
    length: 1_500_000,
    round: 0,
    status: "Idle",
    note: notes.Idle
  }),
  update: {
    ChangedStatus: ($, { status }) =>
      $.evolve({ status: () => status, note: () => notes[status] }),
    // Refused: a new length would move the end of a round under way.
    ChoseLength: ($, { ms }) =>
      $.model.status === "Running" || $.model.status === "Paused"
        ? $.evolve({
          note: () => "Reset the timer before you change its length."
        })
        : $.evolve({
          length: () => ms,
          round: (round) => round + 1,
          status: () => "Idle" as const,
          note: () => notes.Idle
        })
  },
  view: (h, model) =>
    h.div.class("flex w-full flex-wrap items-stretch justify-center gap-4")
      .children(
        Card(h, { class: "w-72 items-center gap-3 px-4" }).children(
          h.p.class("text-muted-foreground").children("Focus"),
          Timer(h, {
            key: `focus-${model.round}`,
            props: { countdown: model.length },
            onEmit: ({ status }) => TimerDemoMessage.ChangedStatus({ status }),
            view: (timer) =>
              h.div.class("flex flex-col items-center gap-3").children(
                TimerDisplay(h, timer, {
                  units: ["minutes", "seconds"],
                  class: "text-5xl"
                }),
                h.div.class("flex gap-2").children(
                  TimerReset(h, timer),
                  TimerToggle(h, timer)
                )
              )
          }),
          h.div.class("flex gap-1").attrs({
            role: "group",
            "aria-label": "Length"
          }).children(
            lengths.map(({ label, ms }) =>
              Button(h, {
                variant: ms === model.length ? "secondary" : "ghost",
                size: "sm"
              })
                .key(label)
                .attr("aria-pressed", ms === model.length ? "true" : "false")
                .on("click", TimerDemoMessage.ChoseLength({ ms }))
                .children(label)
            )
          ),
          h.output.class("text-muted-foreground min-h-10 text-center")
            .children(model.note)
        ),
        Card(h, { class: "w-72 items-center gap-3 px-4" }).children(
          h.p.class("text-muted-foreground").children("Stopwatch"),
          Timer(h, {
            key: "stopwatch",
            props: {},
            view: (timer) =>
              h.div.class("flex flex-col items-center gap-3").children(
                TimerDisplay(h, timer, {
                  units: ["hours", "minutes", "seconds"],
                  labels: true
                }),
                h.div.class("flex gap-2").children(
                  TimerReset(h, timer),
                  TimerToggle(h, timer)
                )
              )
          })
        )
      )
})
