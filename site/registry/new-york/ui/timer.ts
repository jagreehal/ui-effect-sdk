import { Icon } from "@/registry/new-york/lib/icon"
import { RotateCcwIcon } from "@/registry/new-york/lib/icons"
import { PauseIcon, PlayIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { ButtonOptions } from "@/registry/new-york/ui/button"
import { Button } from "@/registry/new-york/ui/button"
import { Clock, Schema, Stream } from "effect"
import type { Component } from "effect/ui"
import { Command, Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// Times are clock readings, and the elapsed time is worked out from them. A
// background tab that ticks late still shows the right time when it does.
const TimerModel = UiSchema.TaggedEnum({
  Idle: {},
  Running: {
    startedAt: Schema.Number,
    now: Schema.Number,
    /** What earlier runs added up to, in ms. */
    banked: Schema.Number
  },
  Paused: { banked: Schema.Number },
  Finished: {}
})

const TimerMessage = UiSchema.TaggedEnum({
  ClickedToggle: {},
  ReadStart: { now: Schema.Number },
  ReadPause: { now: Schema.Number },
  Ticked: { now: Schema.Number },
  ClickedReset: {}
})

export const TimerStatus = Schema.Literals([
  "Idle",
  "Running",
  "Paused",
  "Finished"
])

/** `Changed` reports each start, pause, reset and the end of a countdown. */
export const TimerEvents = UiSchema.TaggedEnum({
  Changed: { status: TimerStatus }
})

const ReadClock = Command.make("ReadClock", {}, () => Clock.currentTimeMillis)

const elapsedOf = (model: typeof TimerModel.Type) =>
  TimerModel.match(model, {
    Idle: () => 0,
    Running: ({ banked, now, startedAt }) =>
      banked + Math.max(0, now - startedAt),
    Paused: ({ banked }) => banked,
    Finished: () => Infinity
  })

/**
 * A stopwatch, or a countdown with `countdown` in ms. It keeps the time;
 * draw the parts below in its `view`:
 *
 * `Timer(h, { props: { countdown: 60_000 }, onEmit: ({ status }) => Message.ChangedTimer({ status }), view: (timer) => TimerDisplay(h, timer, { units: ["minutes", "seconds"] }) })`
 */
export const Timer = Html.component({
  name: "Timer",
  props: Schema.Struct({ countdown: Schema.optional(Schema.Number) }),
  model: TimerModel,
  message: TimerMessage,
  events: TimerEvents
}).make({
  init: () => TimerModel.Idle(),
  update: ($, message) => {
    const { countdown = Infinity } = $.props

    const advance = (now: number) => {
      if ($.model._tag !== "Running") {
        return $.model
      }

      const next = TimerModel.Running({
        startedAt: $.model.startedAt,
        banked: $.model.banked,
        now
      })

      return elapsedOf(next) >= countdown
        ? $.set(TimerModel.Finished()).emit(
          TimerEvents.Changed({ status: "Finished" })
        )
        : $.set(next)
    }

    return TimerMessage.match(message, {
      ClickedToggle: () =>
        $.run(
          Command.map(
            ReadClock.make(),
            (now) =>
              $.model._tag === "Running"
                ? TimerMessage.ReadPause({ now })
                : TimerMessage.ReadStart({ now })
          )
        ),
      ReadStart: ({ now }) =>
        $.model._tag === "Running"
          ? $.model
          : $.set(
            TimerModel.Running({
              startedAt: now,
              now,
              banked: $.model._tag === "Paused" ? $.model.banked : 0
            })
          ).emit(TimerEvents.Changed({ status: "Running" })),
      ReadPause: ({ now }) => {
        if ($.model._tag !== "Running") {
          return $.model
        }

        const banked = $.model.banked + Math.max(0, now - $.model.startedAt)

        return banked >= countdown
          ? advance(now)
          : $.set(TimerModel.Paused({ banked })).emit(
            TimerEvents.Changed({ status: "Paused" })
          )
      },
      Ticked: ({ now }) => advance(now),
      ClickedReset: () =>
        $.set(TimerModel.Idle()).emit(TimerEvents.Changed({ status: "Idle" }))
    })
  },
  subscriptions: ({ model }) => [
    model._tag === "Running" &&
    Subscription.make(
      "tick",
      Stream.tick("100 millis").pipe(
        Stream.mapEffect(() => Clock.currentTimeMillis),
        Stream.map((now) => TimerMessage.Ticked({ now }))
      )
    )
  ],
  parts: (p, model) => {
    const { countdown } = p.props

    const elapsed = elapsedOf(model)

    return {
      status: model._tag,
      /** What the clock shows, in ms: the time left of a countdown, else the time passed. */
      shown: countdown === undefined
        ? elapsed
        : Math.max(0, countdown - elapsed),
      counting: countdown === undefined ? "up" as const : "down" as const,
      clock: p.part("div", (b) => b.attr("role", "timer")),
      toggle: p.part("button", (b) =>
        b.attrs({
          type: "button",
          "aria-label": model._tag === "Running" ? "Pause" : "Start"
        }).on("click", TimerMessage.ClickedToggle())),
      reset: p.part(
        "button",
        (b) =>
          b.attrs({ type: "button", "aria-label": "Reset" }).on(
            "click",
            TimerMessage.ClickedReset()
          )
      )
    }
  }
})

export type TimerParts = Component.Headless.Parts<typeof Timer>

interface ClassOption {
  readonly class?: string | undefined
}

const lengths = {
  days: 86_400_000,
  hours: 3_600_000,
  minutes: 60_000,
  seconds: 1000,
  tenths: 100
} as const

export type TimerUnit = keyof typeof lengths

/** The time split over `units`, largest first. The first one takes the rest, so 90 minutes stay 90 without hours. */
const split = (
  ms: number,
  units: ReadonlyArray<TimerUnit>,
  counting: "up" | "down"
) => {
  const smallest = Math.min(...units.map((unit) => lengths[unit]))

  // Rounded up on the way down, so 0 shows only at the end.
  const round = counting === "down" ? Math.ceil : Math.floor

  let left = round(ms / smallest) * smallest

  return units.map((unit) => {
    const count = Math.floor(left / lengths[unit])

    left -= count * lengths[unit]

    return { unit, count }
  })
}

/** The digits, in the units you choose: `TimerDisplay(h, timer, { units: ["hours", "minutes", "seconds"] })`. */
export const TimerDisplay = <Msg>(
  h: Html.H<Msg>,
  timer: TimerParts,
  options: ClassOption & {
    readonly units: ReadonlyArray<TimerUnit>
    /** Names each unit under its digits. */
    readonly labels?: boolean | undefined
  }
) => {
  const parts = split(timer.shown, options.units, timer.counting)

  return timer
    .clock(
      h.div.class(
        cn(
          "flex items-start justify-center gap-1.5 text-3xl font-semibold tabular-nums",
          options.class
        )
      )
    )
    .attr(
      "aria-label",
      parts.map(({ count, unit }) => `${count} ${unit}`).join(" ")
    )
    .children(
      parts.map(({ count, unit }, index) =>
        h.div.key(unit).class("flex items-start gap-1.5").attr(
          "aria-hidden",
          "true"
        ).children(
          index === 0
            ? null
            : h.span.class("text-muted-foreground font-normal").children(
              unit === "tenths" ? "." : ":"
            ),
          h.span.class("flex flex-col items-center gap-1").children(
            h.span.children(
              unit === "tenths"
                ? String(count)
                : String(count).padStart(2, "0")
            ),
            options.labels === true
              ? h.span.class(
                "text-muted-foreground text-xs font-normal capitalize"
              ).children(unit)
              : null
          )
        )
      )
    )
}

/** Starts the timer, and pauses it while it runs. One button, so focus stays on it. */
export const TimerToggle = <Msg>(
  h: Html.H<Msg>,
  timer: TimerParts,
  options: ButtonOptions = {}
) =>
  timer
    .toggle(Button(h, {
      ...options,
      variant: options.variant ?? "ghost",
      size: options.size ?? "icon"
    }))
    .children(Icon(h, timer.status === "Running" ? PauseIcon : PlayIcon))

/** Stops the timer and puts it back to its start. */
export const TimerReset = <Msg>(
  h: Html.H<Msg>,
  timer: TimerParts,
  options: ButtonOptions = {}
) =>
  timer
    .reset(Button(h, {
      ...options,
      variant: options.variant ?? "ghost",
      size: options.size ?? "icon"
    }))
    .children(Icon(h, RotateCcwIcon))
