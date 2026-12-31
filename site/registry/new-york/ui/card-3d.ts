import { cn } from "@/registry/new-york/lib/utils"
import { Effect } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"

/** Writes the pointer's place, -1 to 1 on each axis, to CSS variables, so a move renders nothing. */
const TrackTilt = Mount.make(
  "Card3D.trackTilt",
  {},
  (stage: HTMLElement) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const listening = new AbortController()
        const { signal } = listening

        const level = () => {
          stage.style.removeProperty("--card-3d-x")
          stage.style.removeProperty("--card-3d-y")
        }

        stage.addEventListener("pointermove", ({ clientX, clientY }) => {
          const box = stage.getBoundingClientRect()

          stage.style.setProperty(
            "--card-3d-x",
            (((clientX - box.x) / box.width) * 2 - 1).toFixed(3)
          )
          stage.style.setProperty(
            "--card-3d-y",
            (((clientY - box.y) / box.height) * 2 - 1).toFixed(3)
          )
        }, { signal })
        stage.addEventListener("pointerleave", level, { signal })
        stage.addEventListener("pointercancel", level, { signal })

        return listening
      }),
      (listening) => Effect.sync(() => listening.abort())
    ).pipe(Effect.as(Component.noop))
)

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The stage, where the pointer is measured. `--card-3d-tilt` is how far the
 * card turns at the stage's edge, `10deg` by default. Under reduced motion it stays
 * flat: `Card3D(h).children(Card3DBody(h).children(Card3DItem(h, { depth: 50 }).children("Title")))`.
 */
export const Card3D = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "group/card-3d flex w-full items-center justify-center perspective-[1000px] [--card-3d-tilt:10deg]",
        options.class
      )
    )
    .attr("data-slot", "card-3d")
    .onMount(TrackTilt())

/** The card that tilts. Anything with `overflow-hidden` inside it flattens its layers. */
export const Card3DBody = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "bg-card text-card-foreground w-full max-w-sm rounded-xl border p-6 shadow-lg transition-transform duration-200 ease-out transform-3d motion-reduce:transition-none",
        "motion-safe:transform-[rotateY(calc(var(--card-3d-x,0)*var(--card-3d-tilt)))_rotateX(calc(var(--card-3d-y,0)*var(--card-3d-tilt)*-1))]",
        options.class
      )
    )
    .attr("data-slot", "card-3d-body")

/** A layer of the card, `depth` pixels off it while the pointer or the keyboard is on the stage. */
export const Card3DItem = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly depth: number }
) =>
  h.div
    .class(
      cn(
        "transition-transform duration-200 ease-out motion-reduce:transition-none motion-safe:group-hover/card-3d:transform-[translateZ(var(--card-3d-depth))] motion-safe:group-has-focus-visible/card-3d:transform-[translateZ(var(--card-3d-depth))]",
        options.class
      )
    )
    .style({ "--card-3d-depth": `${options.depth}px` })
    .attr("data-slot", "card-3d-item")
