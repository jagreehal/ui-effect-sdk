import { onDrag } from "@/registry/new-york/lib/drag"
import { cn } from "@/registry/new-york/lib/utils"
import { Effect, Option, Schema } from "effect"
import { Component, Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

const Point = Schema.Struct({ x: Schema.Number, y: Schema.Number })

const DialMessage = UiSchema.TaggedEnum({
  FoundDirection: { rtl: Schema.Boolean },
  PressedDial: { pointer: Schema.Number, x: Schema.Number, y: Schema.Number },
  MeasuredDial: { point: Point, center: Point },
  DraggedDial: { pointer: Schema.Number, x: Schema.Number, y: Schema.Number },
  ReleasedDial: { pointer: Schema.Number },
  PressedKey: { key: Schema.String, shift: Schema.Boolean }
})

/** `Turned` carries the new angle. The parent's `update` decides whether it takes. */
export const DialEvents = UiSchema.TaggedEnum({
  Turned: { value: Schema.Number }
})

const DialRef = Html.ref("Dial", "div")

const ReadDirection = Mount.make(
  "ReadDirection",
  {},
  (node: Element) =>
    Effect.sync(() => getComputedStyle(node).direction === "rtl")
)

const keys = new Set([
  "ArrowRight",
  "ArrowLeft",
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End"
])

const lastStep = (step: number) => (Math.ceil(360 / step) - 1) * step

/** The nearest step, wrapped into the circle: the top is always 0. */
const snap = (angle: number, step: number) => {
  const snapped = Math.round((((angle % 360) + 360) % 360) / step) * step

  return snapped >= 360 ? 0 : snapped
}

const angleOf = (center: typeof Point.Type, point: typeof Point.Type) =>
  Math.atan2(point.x - center.x, center.y - point.y) * 180 / Math.PI

const keyed = (
  key: string,
  options: {
    readonly value: number
    readonly step: number
    readonly shift: boolean
    readonly rtl: boolean
  }
) => {
  const { rtl, shift, step, value } = options

  if (key === "Home") {
    return 0
  }

  if (key === "End") {
    return lastStep(step)
  }

  // Ten steps, up to a quarter turn.
  const large = Math.min(10, Math.max(1, Math.floor(90 / step))) * step

  const size = shift || key.startsWith("Page") ? large : step

  const up = key === "ArrowUp" || key === "PageUp" ||
    key === (rtl ? "ArrowLeft" : "ArrowRight")

  return snap(value + (up ? size : -size), step)
}

/**
 * The behaviour of a round slider, from 0 at the top clockwise to 359:
 * dragging, the keys and the slider role, all wrapping past the top. Draw it
 * in `view`, as `AngleSlider` and the circular slider do.
 */
export const Dial = Html.component({
  name: "Dial",
  props: Schema.Struct({
    value: Schema.Number,
    /** Names the dial for screen readers. */
    label: Schema.String,
    /** What they hear for the value. `45°` without it. */
    valueText: Schema.optional(Schema.String),
    step: Schema.optional(Schema.Number),
    disabled: Schema.optional(Schema.Boolean)
  }),
  model: Schema.Struct({
    pointer: Schema.NullOr(Schema.Number),
    /** The dial's middle, measured on each press. */
    center: Schema.NullOr(Point),
    rtl: Schema.Boolean
  }),
  message: DialMessage,
  events: DialEvents
}).make({
  init: () => ({ pointer: null, center: null, rtl: false }),
  update: ($, message) => {
    const { disabled, step = 1, value } = $.props

    return DialMessage.match(message, {
      FoundDirection: ({ rtl }) => $.evolve({ rtl: () => rtl }),
      // A second finger leaves the first one's drag alone.
      PressedDial: (point) =>
        disabled === true ||
          ($.model.pointer !== null && $.model.pointer !== point.pointer)
          ? $.model
          : $.run(
            HtmlCommand.measure(
              DialRef,
              Option.match({
                onNone: () => Component.noop,
                onSome: ({ height, left, top, width }) =>
                  DialMessage.MeasuredDial({
                    point: { x: point.x, y: point.y },
                    center: { x: left + width / 2, y: top + height / 2 }
                  })
              })
            )
          ).evolve({ pointer: () => point.pointer, center: () => null }),
      MeasuredDial: ({ center, point }) => {
        const next = snap(angleOf(center, point), step)

        const measured = $.evolve({ center: () => center })

        return next === value
          ? measured
          : measured.emit(DialEvents.Turned({ value: next }))
      },
      DraggedDial: (point) => {
        const { center, pointer } = $.model

        if (center === null || pointer !== point.pointer) {
          return $.model
        }

        const next = snap(angleOf(center, point), step)

        return next === value
          ? $.model
          : $.emit(DialEvents.Turned({ value: next }))
      },
      ReleasedDial: ({ pointer }) =>
        $.model.pointer === pointer
          ? $.evolve({ pointer: () => null })
          : $.model,
      PressedKey: ({ key, shift }) => {
        const next = keyed(key, { value, step, shift, rtl: $.model.rtl })

        return disabled === true || next === value
          ? $.model
          : $.emit(DialEvents.Turned({ value: next }))
      }
    })
  },
  parts: (p, model) => {
    const { disabled, label, step = 1, value, valueText } = p.props

    return {
      value,
      dial: p.part("div", (b) =>
        onDrag(b.ref(DialRef), {
          active: model.pointer !== null,
          press: ({ pointerId, x, y }) =>
            disabled === true
              ? undefined
              : DialMessage.PressedDial({ pointer: pointerId, x, y }),
          move: ({ pointerId, x, y }) =>
            DialMessage.DraggedDial({ pointer: pointerId, x, y }),
          release: ({ pointerId }) =>
            DialMessage.ReleasedDial({ pointer: pointerId })
        })
          .attrs({
            role: "slider",
            tabindex: disabled === true ? undefined : "0",
            "aria-label": label,
            "aria-valuemin": "0",
            "aria-valuemax": String(lastStep(step)),
            "aria-valuenow": String(value),
            "aria-valuetext": valueText ?? `${value}°`,
            "aria-disabled": disabled === true ? "true" : undefined,
            "data-dragging": model.pointer === null ? undefined : ""
          })
          .onMount(
            ReadDirection().pipe(
              Mount.map((rtl) => DialMessage.FoundDirection({ rtl }))
            )
          )
          .on(
            "keydown",
            ({ alt, ctrl, key, meta, shift }) =>
              keys.has(key) && !alt && !ctrl && !meta
                ? DialMessage.PressedKey({ key, shift })
                : undefined,
            { preventDefault: true }
          ))
    }
  }
})

/** The classes every dial shares: a round, focusable box that takes the drag. */
export const dialClass =
  "focus-visible:ring-ring/50 block size-28 shrink-0 cursor-grab touch-none rounded-full outline-none select-none focus-visible:ring-3 data-dragging:cursor-grabbing aria-disabled:pointer-events-none aria-disabled:opacity-50"

export interface DialOptions<Msg> {
  /** The angle in degrees, from 0 to 359. */
  readonly value: number
  readonly label: string
  readonly onChange: (value: number) => Msg
  readonly valueText?: string | undefined
  readonly step?: number | undefined
  readonly disabled?: boolean | undefined
  /** Needed when two dials share a parent. */
  readonly key?: string | undefined
  readonly class?: string | undefined
}

/** What `Dial` takes from a styled dial's options. */
export const dialOptions = <Msg>(options: DialOptions<Msg>) => ({
  key: options.key ?? options.label,
  props: {
    value: options.value,
    label: options.label,
    valueText: options.valueText,
    step: options.step,
    disabled: options.disabled
  },
  onEmit: ({ value }: typeof DialEvents.Type) => options.onChange(value)
})

const ticks = [0, 45, 90, 135, 180, 225, 270, 315]

/**
 * A dial that sets a direction in degrees, clockwise from the top. Its size
 * follows a class, such as `size-40`:
 *
 * `AngleSlider(h, { label: "Rotation", value: model.angle, onChange: (angle) => Message.TurnedImage({ angle }) })`
 */
export const AngleSlider = <Msg>(
  h: Html.H<Msg>,
  options: DialOptions<Msg>
) =>
  Dial(h, {
    ...dialOptions(options),
    view: ({ dial, value }) =>
      dial(h.div.class(cn(dialClass, options.class))).children(
        h.svg.class("size-full").attrs({
          viewBox: "0 0 100 100",
          "aria-hidden": "true"
        }).children(
          h.circle.class("fill-card stroke-border").attrs({
            cx: "50",
            cy: "50",
            r: "48",
            "stroke-width": "3"
          }),
          ticks.map((tick) =>
            h.line
              .key(String(tick))
              .class(
                tick === value ? "stroke-primary" : "stroke-muted-foreground/50"
              )
              .attrs({
                x1: "50",
                y1: "7",
                x2: "50",
                y2: "13",
                "stroke-width": "1.5",
                transform: `rotate(${tick} 50 50)`
              })
          ),
          h.g.attr("transform", `rotate(${value} 50 50)`).children(
            h.line.class("stroke-primary").attrs({
              x1: "50",
              y1: "50",
              x2: "50",
              y2: "12",
              "stroke-width": "2",
              "stroke-linecap": "round"
            }),
            h.circle.class("fill-primary").attrs({
              cx: "50",
              cy: "12",
              r: "5"
            })
          ),
          h.circle.class("fill-muted-foreground").attrs({
            cx: "50",
            cy: "50",
            r: "3.5"
          })
        )
      )
  })
