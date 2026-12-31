import { onDrag } from "@/registry/new-york/lib/drag"
import { cn } from "@/registry/new-york/lib/utils"
import { Effect, Schema } from "effect"
import { Component, Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand, HtmlSubscription } from "effect/ui/html"

const DAY = 86_400_000

// Days are ISO dates, worked out in UTC, so no time zone can move one.
const addDays = (day: string, count: number) =>
  new Date(Date.parse(day) + count * DAY).toISOString().slice(0, 10)

/** How many days lie between two ISO dates. */
const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY)

export const GanttTask = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  /** ISO dates. The task runs through the end of its last day. */
  start: Schema.String,
  end: Schema.String,
  status: Schema.Literals(["planned", "active", "done"])
})

export type GanttTask = typeof GanttTask.Type

const Edge = Schema.Literals(["both", "start", "end"])

const GanttMessage = UiSchema.TaggedEnum({
  FoundDirection: { rtl: Schema.Boolean },
  PressedBar: {
    id: Schema.String,
    edge: Edge,
    pointer: Schema.Number,
    x: Schema.Number
  },
  DraggedBar: { pointer: Schema.Number, x: Schema.Number },
  ReleasedBar: { pointer: Schema.Number },
  LostBar: { pointer: Schema.Number },
  CancelledDrag: {},
  PressedArrow: {
    id: Schema.String,
    edge: Edge,
    direction: Schema.Literals(["left", "right"])
  },
  ClickedRow: { id: Schema.String }
})

/** `Moved` carries the new dates, once per drop or key. The parent's `update` decides whether they take. */
export const GanttEvents = UiSchema.TaggedEnum({
  Moved: { id: Schema.String, start: Schema.String, end: Schema.String }
})

const Bar = Html.ref("Gantt.bar", "button")

const ReadDirection = Mount.make(
  "ReadDirection",
  {},
  (node: Element) =>
    Effect.sync(() => getComputedStyle(node).direction === "rtl")
)

/** The task's dates after `days` on one edge or both. It keeps at least one day. */
const shifted = (task: GanttTask, edge: typeof Edge.Type, days: number) => {
  const length = daysBetween(task.start, task.end)

  return {
    start: edge === "end"
      ? task.start
      : addDays(task.start, edge === "start" ? Math.min(days, length) : days),
    end: edge === "start"
      ? task.end
      : addDays(task.end, edge === "end" ? Math.max(days, -length) : days)
  }
}

const statuses = {
  planned: { name: "Planned", dot: "bg-muted-foreground" },
  active: { name: "In progress", dot: "bg-sky-600 dark:bg-sky-400" },
  done: { name: "Done", dot: "bg-emerald-600 dark:bg-emerald-400" }
}

const format = (
  locale: string,
  day: string,
  options: Intl.DateTimeFormatOptions
) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(
    Date.parse(day)
  )

/** Each month from `from` to `to`, cut to fit: where it starts and how many days show. */
const monthsBetween = (from: string, to: string) => {
  const months: Array<{ day: string; offset: number; days: number }> = []

  let day = from

  while (day <= to) {
    const date = new Date(day)

    const next = new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1)
    ).toISOString().slice(0, 10)

    months.push({
      day,
      offset: daysBetween(from, day),
      days: Math.min(daysBetween(day, next), daysBetween(day, to) + 1)
    })
    day = next
  }

  return months
}

/**
 * A timeline with a bar per task. Drag a bar to reschedule it, or pull an
 * edge to resize it. Left and Right move a bar by a day, and with Shift they
 * move its end. Escape puts a dragged bar back. The dates are the parent's:
 *
 * `Gantt(h, { props: { label: "Roadmap", tasks: model.tasks, from: "2026-03-01", to: "2026-05-31" }, onEmit: ({ id, start, end }) => Message.MovedTask({ id, start, end }) })`
 */
export const Gantt = Html.component({
  name: "Gantt",
  props: Schema.Struct({
    label: Schema.String,
    tasks: Schema.Array(GanttTask),
    /** The first and last day shown. */
    from: Schema.String,
    to: Schema.String,
    /** Dated lines across the rows, such as today or a launch. */
    markers: Schema.optionalKey(Schema.Array(Schema.Struct({
      day: Schema.String,
      name: Schema.String
    }))),
    /** The width of a day in pixels, 8 by default. */
    dayWidth: Schema.optionalKey(Schema.Number),
    /** `en-US` by default. */
    locale: Schema.optionalKey(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    drag: Schema.NullOr(Schema.Struct({
      id: Schema.String,
      edge: Edge,
      pointer: Schema.Number,
      from: Schema.Number,
      days: Schema.Number
    })),
    rtl: Schema.Boolean
  }),
  message: GanttMessage,
  events: GanttEvents
}).make({
  init: () => ({ drag: null, rtl: false }),
  // Ends the drag of a bar that was removed. A bar still here hears its own
  // release first.
  subscriptions: ({ model: { drag } }) =>
    drag === null
      ? []
      : (["pointerup", "pointercancel"] as const).map((type) =>
        HtmlSubscription.onDocument(
          type,
          ({ pointerId }) => GanttMessage.LostBar({ pointer: pointerId })
        )
      ),
  update: ($, message) => {
    const { dayWidth = 8, tasks } = $.props

    const { drag, rtl } = $.model

    const move = (id: string, edge: typeof Edge.Type, days: number) => {
      const task = tasks.find((task) => task.id === id)

      if (task === undefined) {
        return []
      }

      const next = shifted(task, edge, days)

      return next.start === task.start && next.end === task.end
        ? []
        : [GanttEvents.Moved({ id, ...next })]
    }

    // The dragged bar may have been removed.
    const dragging = tasks.some(({ id }) => id === drag?.id)

    return GanttMessage.match(message, {
      FoundDirection: ({ rtl }) => $.evolve({ rtl: () => rtl }),
      // A second finger leaves the first one's drag alone.
      PressedBar: ({ edge, id, pointer, x }) =>
        dragging && drag?.pointer !== pointer
          ? $.model
          // Focused for Escape, as Safari leaves a pressed button without focus.
          : $.evolve({
            drag: () => ({ id, edge, pointer, from: x, days: 0 })
          }).run(
            HtmlCommand.focus(Bar.at(id), () => Component.noop, {
              preventScroll: true
            })
          ),
      DraggedBar: ({ pointer, x }) =>
        drag?.pointer !== pointer ? $.model : $.evolve({
          drag: () => ({
            ...drag,
            days: Math.round((x - drag.from) * (rtl ? -1 : 1) / dayWidth)
          })
        }),
      ReleasedBar: ({ pointer }) =>
        drag?.pointer !== pointer
          ? $.model
          : $.evolve({ drag: () => null }).emit(
            ...move(drag.id, drag.edge, drag.days)
          ),
      LostBar: ({ pointer }) =>
        drag?.pointer === pointer
          ? $.evolve({ drag: () => null })
          : $.model,
      CancelledDrag: () => $.evolve({ drag: () => null }),
      PressedArrow: ({ direction, edge, id }) =>
        !dragging
          ? $.emit(...move(id, edge, (direction === "right") === rtl ? -1 : 1))
          : $.model,
      ClickedRow: ({ id }) =>
        $.run(
          HtmlCommand.scrollIntoView(Bar.at(id), () => Component.noop, {
            block: "nearest",
            inline: "center"
          })
        )
    })
  },
  view: (h, model) => {
    const {
      dayWidth = 8,
      from,
      label,
      locale = "en-US",
      markers = [],
      tasks,
      to
    } = h.props

    const { drag } = model

    const width = (daysBetween(from, to) + 1) * dayWidth

    const at = (day: string) => daysBetween(from, day) * dayWidth

    const long = (day: string) => format(locale, day, { dateStyle: "medium" })

    const edge = (task: GanttTask, side: "start" | "end") =>
      h.span
        .key(side)
        .class(
          cn(
            "absolute inset-y-0 w-2.5 cursor-ew-resize touch-none before:absolute before:inset-y-1.5 before:w-0.5 before:rounded-full before:bg-current before:opacity-0 group-hover/bar:before:opacity-40 group-focus-visible/bar:before:opacity-40",
            side === "start" ? "start-0 before:start-1" : "end-0 before:end-1"
          )
        )
        .on(
          "pointerdown",
          ({ button, pointerId, x }) =>
            button === 0
              ? GanttMessage.PressedBar({
                id: task.id,
                edge: side,
                pointer: pointerId,
                x
              })
              : undefined,
          { capturePointer: true }
        )

    return h.div
      .class(
        cn(
          "bg-card text-card-foreground w-full overflow-x-auto overscroll-x-contain rounded-xl border text-sm",
          h.props.class
        )
      )
      .attrs({ role: "group", "aria-label": label })
      .onMount(
        ReadDirection().pipe(
          Mount.map((rtl) => GanttMessage.FoundDirection({ rtl }))
        )
      )
      .children(
        h.p.class("sr-only").id(h.id("keys")).children(
          "Left and Right move the task by a day. With Shift, they move its end."
        ),
        h.div.class("flex w-max min-w-full").children(
          h.div
            .class("bg-card sticky start-0 z-20 w-32 shrink-0 border-e sm:w-52")
            .children(
              h.div
                .class(
                  "text-muted-foreground flex h-14 items-end justify-between border-b px-3 pb-2 text-xs"
                )
                .children(
                  "Task",
                  h.span.class("hidden sm:inline").children("Length")
                ),
              h.ul.class("pt-6").children(
                tasks.map((task) => {
                  const days = daysBetween(task.start, task.end) + 1

                  return h.li.key(task.id).children(
                    h.button
                      .class(
                        "hover:bg-muted/50 focus-visible:ring-ring/50 flex h-10 w-full items-center gap-2 px-3 text-start outline-none focus-visible:ring-3 focus-visible:ring-inset"
                      )
                      .attr("type", "button")
                      .on("click", GanttMessage.ClickedRow({ id: task.id }))
                      .children(
                        h.span.class(
                          cn(
                            "size-2 shrink-0 rounded-full",
                            statuses[task.status].dot
                          )
                        ),
                        h.span.class("min-w-0 flex-1 truncate").children(
                          task.name
                        ),
                        h.span.class("sr-only").children(
                          `, ${statuses[task.status].name},`
                        ),
                        h.span.class(
                          "text-muted-foreground hidden text-xs tabular-nums sm:inline"
                        ).children(`${days} ${days === 1 ? "day" : "days"}`)
                      )
                  )
                })
              )
            ),
          h.div
            .class("relative shrink-0 overflow-hidden")
            .style({ width: `${width}px` })
            .children(
              h.div.class("relative h-14 border-b").children(
                monthsBetween(from, to).map(({ day, days, offset }) =>
                  h.span
                    .key(day)
                    .class(
                      "text-muted-foreground absolute bottom-0 flex h-full items-end overflow-hidden border-s px-2 pb-2 text-xs whitespace-nowrap first:border-s-0"
                    )
                    .style({
                      insetInlineStart: `${offset * dayWidth}px`,
                      width: `${days * dayWidth}px`
                    })
                    .children(
                      format(locale, day, { month: "short", year: "numeric" })
                    )
                )
              ),
              monthsBetween(from, to).slice(1).map(({ day, offset }) =>
                h.span
                  .key(`line-${day}`)
                  .class("bg-border absolute top-14 bottom-0 w-px")
                  .style({ insetInlineStart: `${offset * dayWidth}px` })
              ),
              markers.map(({ day, name }) =>
                h.span
                  .key(`marker-${name}`)
                  .class("bg-foreground/60 absolute top-14 bottom-0 w-px")
                  .style({ insetInlineStart: `${at(day)}px` })
                  .children(
                    h.span
                      .class(
                        "bg-foreground text-background absolute start-0 top-0 rounded-ee-md px-1.5 py-0.5 text-[0.65rem] whitespace-nowrap"
                      )
                      .children(name)
                  )
              ),
              h.ul.class("relative pt-6").children(
                tasks.map((task) => {
                  const moving = drag !== null && drag.id === task.id

                  const { end, start } = moving
                    ? shifted(task, drag.edge, drag.days)
                    : task

                  return h.li.key(task.id).class("relative h-10").children(
                    onDrag(h.button.ref(Bar.at(task.id)), {
                      active: moving,
                      press: ({ pointerId, x }) =>
                        GanttMessage.PressedBar({
                          id: task.id,
                          edge: "both",
                          pointer: pointerId,
                          x
                        }),
                      move: ({ pointerId, x }) =>
                        GanttMessage.DraggedBar({ pointer: pointerId, x }),
                      release: ({ pointerId }) =>
                        GanttMessage.ReleasedBar({ pointer: pointerId }),
                      cancel: ({ pointerId }) =>
                        GanttMessage.LostBar({ pointer: pointerId })
                    })
                      .class(
                        "group/bar bg-secondary text-secondary-foreground hover:border-ring focus-visible:border-ring focus-visible:ring-ring/50 data-dragging:border-ring absolute inset-y-1 flex cursor-grab touch-none scroll-ms-36 items-center rounded-md border px-3 text-start text-xs outline-none select-none focus-visible:ring-3 data-dragging:z-10 data-dragging:cursor-grabbing data-dragging:shadow-md sm:scroll-ms-56"
                      )
                      .style({
                        insetInlineStart: `${at(start)}px`,
                        width: `${(daysBetween(start, end) + 1) * dayWidth}px`
                      })
                      .attrs({
                        type: "button",
                        title: `${long(start)} – ${long(end)}`,
                        "aria-label": `${task.name}, ${long(start)} to ${
                          long(end)
                        }`,
                        "aria-describedby": h.id("keys"),
                        "data-dragging": moving ? "" : undefined
                      })
                      .on(
                        "keydown",
                        ({ alt, ctrl, key, meta, shift }) => {
                          if (key === "Escape" && moving) {
                            return GanttMessage.CancelledDrag()
                          }

                          const arrow = key === "ArrowLeft" ||
                            key === "ArrowRight"

                          return arrow && !alt && !ctrl && !meta
                            ? GanttMessage.PressedArrow({
                              id: task.id,
                              edge: shift ? "end" : "both",
                              direction: key === "ArrowLeft" ? "left" : "right"
                            })
                            : undefined
                        },
                        { preventDefault: true }
                      )
                      .children(
                        edge(task, "start"),
                        h.span.key("name").class("truncate").children(
                          task.name
                        ),
                        edge(task, "end")
                      )
                  )
                })
              ),
              h.div.class("h-3")
            )
        )
      )
  }
})
