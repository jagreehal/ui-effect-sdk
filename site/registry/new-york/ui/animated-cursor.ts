import { cn } from "@/registry/new-york/lib/utils"
import { Effect } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"

const interactive =
  "a[href], button:enabled, input:enabled, select:enabled, textarea:enabled, label, summary, [data-cursor=interactive]"

/** Writes the pointer's place to CSS variables, so a move renders nothing. */
const TrackCursor = Mount.make(
  "AnimatedCursor.track",
  {},
  (area: HTMLElement) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const listening = new AbortController()
        const { signal } = listening

        area.addEventListener("pointermove", (event) => {
          if (event.pointerType === "touch") {
            return
          }

          const box = area.getBoundingClientRect()

          area.style.setProperty(
            "--cursor-x",
            `${event.clientX - box.x - area.clientLeft}px`
          )
          area.style.setProperty(
            "--cursor-y",
            `${event.clientY - box.y - area.clientTop}px`
          )
          area.toggleAttribute("data-active", true)
          area.toggleAttribute(
            "data-interactive",
            event.target instanceof Element
              && event.target.closest(interactive) !== null
          )
        }, { signal })
        area.addEventListener("pointerleave", () => {
          area.removeAttribute("data-active")
          area.removeAttribute("data-interactive")
        }, { signal })

        return listening
      }),
      (listening) => Effect.sync(() => listening.abort())
    ).pipe(Effect.as(Component.noop))
)

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The area whose pointer is replaced. Keep it to one decorative section, away
 * from text fields. Touch, reduced motion and forced colors keep the system's
 * pointer: `AnimatedCursor(h).children(content, Cursor(h), CursorFollow(h).children("You"))`.
 */
export const AnimatedCursor = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div
    .class(
      cn(
        "group/cursor relative overflow-hidden motion-safe:not-forced-colors:data-active:cursor-none motion-safe:not-forced-colors:data-active:**:cursor-none",
        options.class
      )
    )
    .attr("data-slot", "animated-cursor")
    .onMount(TrackCursor())

const part =
  "pointer-events-none absolute top-0 left-0 z-20 opacity-0 motion-safe:group-data-active/cursor:opacity-100 forced-colors:hidden"

/**
 * The dot on the pointer. It grows over links and buttons; classes under
 * `group-data-interactive/cursor:` say how.
 */
export const Cursor = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span
    .class(
      cn(
        part,
        "bg-primary size-4 translate-x-[calc(var(--cursor-x,0px)-50%)] translate-y-[calc(var(--cursor-y,0px)-50%)] rounded-full transition-[scale,opacity,background-color] duration-200 group-data-interactive/cursor:scale-250 group-data-interactive/cursor:bg-primary/25",
        options.class
      )
    )
    .attrs({ "aria-hidden": "true", "data-slot": "cursor" })

/** A label that eases after the pointer, below its end side. `--cursor-gap` sets how far off it is. */
export const CursorFollow = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.span
    .class(
      cn(
        part,
        "bg-primary text-primary-foreground translate-x-[calc(var(--cursor-x,0px)+var(--cursor-gap))] translate-y-[calc(var(--cursor-y,0px)+var(--cursor-gap))] rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-[translate,opacity] duration-400 ease-out [--cursor-gap:1rem] rtl:translate-x-[calc(var(--cursor-x,0px)-100%-var(--cursor-gap))]",
        options.class
      )
    )
    .attrs({ "aria-hidden": "true", "data-slot": "cursor-follow" })
