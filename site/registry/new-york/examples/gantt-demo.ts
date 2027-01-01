import { Button } from "@/registry/new-york/ui/button"
import { Gantt, GanttTask } from "@/registry/new-york/ui/gantt"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// Each task waits for the one named here.
const waitsFor = new Map([
  ["build", "design"],
  ["test", "build"],
  ["launch", "test"]
])

const zooms = [
  { name: "Day", dayWidth: 28 },
  { name: "Month", dayWidth: 8 },
  { name: "Quarter", dayWidth: 4 }
]

const short = (day: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC"
  }).format(Date.parse(day))

const GanttDemoMessage = UiSchema.TaggedEnum({
  MovedTask: { id: Schema.String, start: Schema.String, end: Schema.String },
  ChoseZoom: { dayWidth: Schema.Number }
})

export const GanttDemo = Html.component({
  name: "GanttDemo",
  model: Schema.Struct({
    tasks: Schema.Array(GanttTask),
    dayWidth: Schema.Number,
    note: Schema.String
  }),
  message: GanttDemoMessage
}).make({
  init: () => ({
    tasks: [
      {
        id: "design",
        name: "Design",
        start: "2026-03-05",
        end: "2026-03-20",
        status: "done"
      },
      {
        id: "build",
        name: "Build",
        start: "2026-03-23",
        end: "2026-04-24",
        status: "active"
      },
      {
        id: "copy",
        name: "Help pages",
        start: "2026-04-01",
        end: "2026-04-18",
        status: "active"
      },
      {
        id: "test",
        name: "Beta test",
        start: "2026-04-27",
        end: "2026-05-15",
        status: "planned"
      },
      {
        id: "launch",
        name: "Launch week",
        start: "2026-05-18",
        end: "2026-05-24",
        status: "planned"
      }
    ],
    dayWidth: 8,
    note:
      "Build waits for Design, Beta test for Build, and Launch week for Beta test."
  }),
  update: {
    MovedTask: ($, { end, id, start }) => {
      const { tasks } = $.model

      const task = tasks.find((task) => task.id === id)

      if (task === undefined) {
        return $.model
      }

      // Refused: a task starts once the one it waits for is over.
      const before = tasks.find(({ id: other }) => other === waitsFor.get(id))

      if (before !== undefined && start <= before.end) {
        return $.evolve({
          note: () =>
            `${task.name} waits for ${before.name}, which ends on ${
              short(before.end)
            }, so it stayed.`
        })
      }

      const after = tasks.find((other) => waitsFor.get(other.id) === id)

      if (after !== undefined && end >= after.start) {
        return $.evolve({
          note: () =>
            `${after.name} starts on ${
              short(after.start)
            } and waits for ${task.name}, so it stayed.`
        })
      }

      return $.evolve({
        tasks: (tasks) =>
          tasks.map((task) => task.id === id ? { ...task, start, end } : task),
        note: () => `${task.name} runs ${short(start)} to ${short(end)}.`
      })
    },
    ChoseZoom: ($, { dayWidth }) => $.evolve({ dayWidth: () => dayWidth })
  },
  view: (h, model) =>
    h.div.class("flex w-full min-w-0 flex-col gap-3").children(
      h.div.class("flex gap-1").attrs({ role: "group", "aria-label": "Zoom" })
        .children(
          zooms.map(({ dayWidth, name }) =>
            Button(h, {
              variant: dayWidth === model.dayWidth ? "secondary" : "ghost",
              size: "sm"
            })
              .key(name)
              .attr(
                "aria-pressed",
                dayWidth === model.dayWidth ? "true" : "false"
              )
              .on("click", GanttDemoMessage.ChoseZoom({ dayWidth }))
              .children(name)
          )
        ),
      Gantt(h, {
        props: {
          label: "Release plan",
          tasks: model.tasks,
          from: "2026-03-01",
          to: "2026-06-14",
          dayWidth: model.dayWidth,
          locale: "en-GB",
          markers: [
            { day: "2026-04-08", name: "Today" },
            { day: "2026-05-18", name: "Conference" }
          ]
        },
        onEmit: ({ end, id, start }) =>
          GanttDemoMessage.MovedTask({ id, start, end })
      }),
      h.output.class("text-muted-foreground px-1 text-sm").children(model.note)
    )
})
