import { cn } from "@/registry/new-york/lib/utils"
import { Effect, Schema, Stream } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"

const beamArgs = {
  from: Schema.String,
  to: Schema.String,
  bend: Schema.Number
}

const nodeNamed = (parent: Element, name: string) =>
  parent.querySelector(`[data-beam-node="${CSS.escape(name)}"]`)

/** Draws the line between the two nodes, and again when any of them changes size. */
const DrawBeam = Mount.make(
  "AnimatedBeam.draw",
  { args: beamArgs },
  (svg: SVGSVGElement, _args, changes) =>
    Stream.runForEach(
      Stream.switchMap(
        changes,
        (args) =>
          Stream.callback<never>(() =>
            Effect.acquireRelease(
              Effect.sync(() => {
                const parent = svg.parentElement

                const from = parent && nodeNamed(parent, args.from)
                const to = parent && nodeNamed(parent, args.to)

                const draw = () => {
                  if (!from || !to) {
                    return
                  }

                  const box = svg.getBoundingClientRect()
                  const a = from.getBoundingClientRect()
                  const b = to.getBoundingClientRect()
                  const x1 = a.x + a.width / 2 - box.x
                  const y1 = a.y + a.height / 2 - box.y
                  const x2 = b.x + b.width / 2 - box.x
                  const y2 = b.y + b.height / 2 - box.y
                  const middle = (x1 + x2) / 2

                  const d = `M ${x1},${y1} C ${middle},${
                    y1 - args.bend
                  } ${middle},${y2 - args.bend} ${x2},${y2}`

                  for (const path of svg.querySelectorAll("path")) {
                    path.setAttribute("d", d)
                  }
                }

                // Redraws on a change of size. A node that only moves keeps its line until then.
                const observer = new ResizeObserver(draw)

                for (const element of [svg, from, to]) {
                  if (element) {
                    observer.observe(element)
                  }
                }

                return observer
              }),
              (observer) => Effect.sync(() => observer.disconnect())
            )
          )
      ),
      () => Effect.void
    ).pipe(Effect.as(Component.noop))
)

/**
 * One end of a beam: `BeamNode(h, { name: "hub" }).children("Hub")`. It has
 * to be opaque, since the lines run to its middle.
 */
export const BeamNode = <Msg>(
  h: Html.H<Msg>,
  options: { readonly name: string; readonly class?: string | undefined }
) =>
  h.div
    .class(
      cn(
        "bg-card text-card-foreground relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full border shadow-xs [&_svg]:size-5",
        options.class
      )
    )
    .attrs({ "data-slot": "beam-node", "data-beam-node": options.name })

/**
 * A line between two `BeamNode`s, with a light running along it. Make it a
 * child of the `relative` element that holds both:
 * `AnimatedBeam(h, { from: "client", to: "server", bend: 30 })`.
 * The nodes are looked up once, so render a beam only once both exist.
 * It's a picture, so say in text what the connection means. The light never
 * stops by itself: give people a button that sets `paused`. Under reduced
 * motion only the line shows.
 */
export const AnimatedBeam = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly from: string
    readonly to: string
    /** How far the line bows, in pixels: up when positive. */
    readonly bend?: number | undefined
    /** Seconds before the light first sets off. */
    readonly delay?: number | undefined
    readonly paused?: boolean | undefined
    /** Runs the light from `to` back to `from`. */
    readonly reverse?: boolean | undefined
    /** A text color for the light. */
    readonly class?: string | undefined
  }
) => {
  const { bend = 0, delay = 0, from, to } = options

  // A long faint dash with a short bright one in its middle, so the light has soft ends.
  const light = (length: number) =>
    h.path
      .key(`light-${length}`)
      .class(
        cn(
          "animate-[animated-beam-run_4s_ease-in-out_infinite_backwards] motion-reduce:hidden",
          options.reverse === true && "[animation-direction:reverse]",
          options.paused === true && "[animation-play-state:paused]"
        )
      )
      .attrs({
        pathLength: "1",
        stroke: "currentColor",
        "stroke-width": "2",
        "stroke-opacity": "0.5"
      })
      .style({
        "--beam-light": String(length),
        strokeDasharray: `${length} 3`,
        animationDelay: `${delay}s`
      })

  return h.svg
    .class(
      cn(
        "text-primary pointer-events-none absolute inset-0 size-full overflow-visible",
        options.class
      )
    )
    .attrs({
      "aria-hidden": "true",
      "data-slot": "animated-beam",
      fill: "none"
    })
    .onMount(DrawBeam({ from, to, bend }))
    .children(
      h.path.key("line").class("text-foreground/20").attrs({
        stroke: "currentColor",
        "stroke-width": "2"
      }),
      light(0.2),
      light(0.1)
    )
}
