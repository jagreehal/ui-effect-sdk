import { Icon } from "@/registry/new-york/lib/icon"
import {
  ChevronLeftIcon,
  ChevronRightIcon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { Effect, Schema } from "effect"
import { Component, Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

const DAY = 86_400_000

// Days are ISO dates, worked out in UTC, so no time zone can move one.
const addDays = (day: string, count: number) =>
  new Date(Date.parse(day) + count * DAY).toISOString().slice(0, 10)

const format = (
  locale: string,
  day: string,
  options: Intl.DateTimeFormatOptions
) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(
    Date.parse(day)
  )

const MiniCalendarMessage = UiSchema.TaggedEnum({
  FoundDirection: { rtl: Schema.Boolean },
  ClickedDay: { day: Schema.String },
  ClickedPage: { pages: Schema.Number },
  PressedKey: { day: Schema.String, key: Schema.String }
})

/** `Picked` carries the day's ISO date. The parent's `update` decides whether it takes. */
export const MiniCalendarEvents = UiSchema.TaggedEnum({
  Picked: { day: Schema.String }
})

const Day = Html.ref("MiniCalendar.day", "button")

const ReadDirection = Mount.make(
  "ReadDirection",
  {},
  (node: Element) =>
    Effect.sync(() => getComputedStyle(node).direction === "rtl")
)

const keys = new Set([
  "ArrowLeft",
  "ArrowRight",
  "Home",
  "End",
  "PageUp",
  "PageDown"
])

/** The day a key moves to. */
const targetOf = (
  key: string,
  { day, days, rtl, start }: {
    readonly day: string
    readonly days: number
    readonly rtl: boolean
    readonly start: string
  }
) => {
  switch (key) {
    case "Home":
      return start
    case "End":
      return addDays(start, days - 1)
    case "PageUp":
      return addDays(day, -days)
    case "PageDown":
      return addDays(day, days)
    default:
      return addDays(day, key === (rtl ? "ArrowLeft" : "ArrowRight") ? 1 : -1)
  }
}

/**
 * A strip of days between two arrows that page through them. Dates are ISO
 * strings, such as `2026-03-14`:
 *
 * `MiniCalendar(h, { props: { label: "Delivery day", value: model.day, today: "2026-03-14" }, onEmit: ({ day }) => Message.PickedDay({ day }) })`
 */
export const MiniCalendar = Html.component({
  name: "MiniCalendar",
  props: Schema.Struct({
    /** Says what the day is for. */
    label: Schema.String,
    value: Schema.NullOr(Schema.String),
    today: Schema.String,
    /** How many days show, 5 by default. */
    days: Schema.optionalKey(Schema.Number),
    /** `en-US` by default. */
    locale: Schema.optionalKey(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    start: Schema.String,
    /** The day the keys last reached. */
    focused: Schema.NullOr(Schema.String),
    rtl: Schema.Boolean
  }),
  message: MiniCalendarMessage,
  events: MiniCalendarEvents
}).make({
  init: ($) => ({
    start: $.props.value ?? $.props.today,
    focused: null,
    rtl: false
  }),
  update: {
    FoundDirection: ($, { rtl }) => $.evolve({ rtl: () => rtl }),
    ClickedDay: ($, { day }) =>
      $.evolve({ focused: () => day }).emit(MiniCalendarEvents.Picked({ day })),
    ClickedPage: ($, { pages }) =>
      $.evolve({
        start: (start) => addDays(start, pages * ($.props.days ?? 5))
      }),
    PressedKey: ($, { day, key }) => {
      const { days = 5 } = $.props

      const { rtl, start } = $.model

      const target = targetOf(key, { day, days, rtl, start })

      const pages = Math.floor(
        (Date.parse(target) - Date.parse(start)) / DAY / days
      )

      return $.evolve({
        focused: () => target,
        start: () => addDays(start, pages * days)
      }).run(HtmlCommand.focus(Day.at(target), () => Component.noop))
    }
  },
  view: (h, model) => {
    const { days = 5, label, locale = "en-US", today, value } = h.props

    const shown = Array.from(
      { length: days },
      (_, index) => addDays(model.start, index)
    )

    const stop =
      [model.focused, value, today].find((day) =>
        day !== null && shown.includes(day)
      ) ?? shown[0]

    const page = (pages: number) =>
      Button(h, { variant: "ghost", size: "icon-sm" })
        .key(pages < 0 ? "previous" : "next")
        .attr(
          "aria-label",
          `${pages < 0 ? "Previous" : "Next"} ${days} ${
            days === 1 ? "day" : "days"
          }`
        )
        .on("click", MiniCalendarMessage.ClickedPage({ pages }))
        .children(
          Icon(h, pages < 0 ? ChevronLeftIcon : ChevronRightIcon, {
            class: "size-4 rtl:rotate-180"
          })
        )

    return h.div
      .class(
        cn(
          "bg-card text-card-foreground flex w-fit max-w-full items-center gap-1 rounded-xl border p-1.5",
          h.props.class
        )
      )
      .attrs({ role: "group", "aria-label": label })
      .onMount(
        ReadDirection().pipe(
          Mount.map((rtl) => MiniCalendarMessage.FoundDirection({ rtl }))
        )
      )
      .children(
        page(-1),
        shown.map((day) =>
          h.button
            .key(day)
            .ref(Day.at(day))
            .class(
              "hover:bg-muted focus-visible:ring-ring/50 aria-pressed:bg-primary aria-pressed:text-primary-foreground data-weekend:not-aria-pressed:text-muted-foreground relative flex h-12 w-11 min-w-0 flex-col items-center justify-center rounded-lg text-sm font-medium tabular-nums outline-none focus-visible:ring-3 aria-[current=date]:after:absolute aria-[current=date]:after:bottom-1 aria-[current=date]:after:size-1 aria-[current=date]:after:rounded-full aria-[current=date]:after:bg-current"
            )
            .attrs({
              type: "button",
              tabindex: day === stop ? "0" : "-1",
              "aria-label": format(locale, day, { dateStyle: "full" }),
              "aria-pressed": day === value ? "true" : "false",
              "aria-current": day === today ? "date" : undefined,
              "data-weekend": [0, 6].includes(new Date(day).getUTCDay())
                ? ""
                : undefined
            })
            .on("click", MiniCalendarMessage.ClickedDay({ day }))
            .on(
              "keydown",
              ({ alt, ctrl, key, meta }) =>
                keys.has(key) && !alt && !ctrl && !meta
                  ? MiniCalendarMessage.PressedKey({ day, key })
                  : undefined,
              { preventDefault: true }
            )
            .children(
              h.span.class("text-[0.65rem] leading-tight font-normal uppercase")
                .children(format(locale, day, { weekday: "short" })),
              h.span.class("leading-tight").children(
                format(locale, day, { day: "numeric" })
              )
            )
        ),
        page(1)
      )
  }
})
