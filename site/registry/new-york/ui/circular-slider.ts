import { cn } from "@/registry/new-york/lib/utils"
import type { DialOptions } from "@/registry/new-york/ui/angle-slider"
import {
  Dial,
  dialClass,
  dialOptions
} from "@/registry/new-york/ui/angle-slider"
import type { Html } from "effect/ui/html"

/**
 * A knob whose ring fills as it turns, for an amount such as a volume. The
 * value is an angle from 0 to 359, which you map to your scale:
 *
 * `CircularSlider(h, { label: "Volume", value: model.angle, center: "45%", onChange: (angle) => Message.TurnedVolume({ angle }) })`
 */
export const CircularSlider = <Msg>(
  h: Html.H<Msg>,
  options: DialOptions<Msg> & {
    /** The text inside the ring. */
    readonly center?: string | undefined
    /** Angles that get a tick. They light up once the ring reaches them. */
    readonly markers?: ReadonlyArray<number> | undefined
    /** The ring's stroke, as a part of 100. */
    readonly thickness?: number | undefined
  }
) => {
  const { center, markers = [], thickness = 6 } = options

  const radius = 50 - Math.max(thickness, 8) / 2 - 2

  return Dial(h, {
    ...dialOptions(options),
    view: ({ dial, value }) =>
      dial(h.div.class(cn(dialClass, "relative", options.class))).children(
        h.svg.class("size-full").attrs({
          viewBox: "0 0 100 100",
          "aria-hidden": "true"
        }).children(
          h.circle.class("stroke-muted fill-none").attrs({
            cx: "50",
            cy: "50",
            r: String(radius),
            "stroke-width": String(thickness)
          }),
          // A round cap would draw a dot at 0.
          value === 0 ?
            null :
            h.circle.key("range").class("stroke-primary fill-none").attrs({
              cx: "50",
              cy: "50",
              r: String(radius),
              "stroke-width": String(thickness),
              "stroke-linecap": "round",
              pathLength: "360",
              "stroke-dasharray": `${value} 360`,
              transform: "rotate(-90 50 50)"
            }),
          markers.map((marker) =>
            h.line
              .key(`marker-${marker}`)
              .class(
                marker <= value
                  ? "stroke-primary"
                  : "stroke-muted-foreground/50"
              )
              .attrs({
                x1: "50",
                x2: "50",
                y1: String(50 - radius + thickness / 2 + 3),
                y2: String(50 - radius + thickness / 2 + 7),
                "stroke-width": "1.5",
                "stroke-linecap": "round",
                transform: `rotate(${marker} 50 50)`
              })
          ),
          h.circle.key("knob").class("stroke-primary fill-white").attrs({
            cx: "50",
            cy: String(50 - radius),
            r: String(Math.max(thickness, 8) / 2 + 1.5),
            "stroke-width": "1",
            transform: `rotate(${value} 50 50)`
          })
        ),
        h.span
          .class(
            "pointer-events-none absolute inset-0 grid place-items-center text-lg font-medium tabular-nums"
          )
          .children(center ?? "")
      )
  })
}
