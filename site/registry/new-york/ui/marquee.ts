import { cn } from "@/registry/new-york/lib/utils"
import { Effect } from "effect"
import type { View } from "effect/ui"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"

// Focus scrolls an item into view. Once it leaves, the loop starts from 0 again.
const Rewind = Mount.make(
  "Marquee.rewind",
  {},
  (box: HTMLElement) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const listening = new AbortController()

        box.addEventListener("focusout", ({ relatedTarget }) => {
          const inside = relatedTarget instanceof Node
            && box.contains(relatedTarget)

          // Under reduced motion people scroll it themselves.
          if (
            !inside && !matchMedia("(prefers-reduced-motion: reduce)").matches
          ) {
            box.scrollTo(0, 0)
          }
        }, { signal: listening.signal })

        return listening
      }),
      (listening) => Effect.sync(() => listening.abort())
    ).pipe(Effect.as(Component.noop))
)

/**
 * Items that loop on their own: a row, or a column with `vertical`, which
 * needs a height such as `h-72`. The pointer or focus inside holds it still.
 * Anything that loops for over five seconds also needs a button that sets
 * `paused`. Under reduced motion it's a still row that scrolls.
 *
 * `Marquee(h, { label: "Customers", items: logos.map((logo) => Logo(h, logo)), paused: model.paused })`
 *
 * `--marquee-duration` is the time one loop takes (30s), `--marquee-gap` the
 * space between items (1rem).
 */
export const Marquee = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly label: string
    readonly items: ReadonlyArray<View.Content<Msg>>
    readonly class?: string | undefined
    readonly paused?: boolean | undefined
    readonly reverse?: boolean | undefined
    readonly vertical?: boolean | undefined
  }
) => {
  const vertical = options.vertical === true

  // `min-*-full` spreads a short set over the frame, so no gap opens in the loop.
  const set = h.div.class(
    cn(
      "flex shrink-0 items-center justify-around gap-(--marquee-gap)",
      "group-hover/marquee:[animation-play-state:paused] group-focus-within/marquee:[animation-play-state:paused] group-data-paused/marquee:[animation-play-state:paused] group-data-reverse/marquee:[animation-direction:reverse] motion-reduce:animate-none",
      vertical
        ? "min-h-full animate-[marquee-y_var(--marquee-duration)_linear_infinite] flex-col"
        : "min-w-full animate-[marquee-x_var(--marquee-duration)_linear_infinite]"
    )
  )

  return h.div
    .class(
      cn(
        "group/marquee flex w-full gap-(--marquee-gap) overflow-hidden rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [--marquee-duration:30s] [--marquee-gap:1rem] [--marquee-sign:-1] motion-reduce:overflow-auto motion-reduce:mask-none rtl:[--marquee-sign:1]",
        vertical
          ? "flex-col mask-[linear-gradient(to_bottom,transparent,black_12%_88%,transparent)]"
          : "mask-[linear-gradient(to_right,transparent,black_12%_88%,transparent)]",
        options.class
      )
    )
    .attrs({
      role: "region",
      // Focus holds it still, and scrolls the row that reduced motion shows.
      tabindex: "0",
      "aria-roledescription": "marquee",
      "aria-label": options.label,
      "data-slot": "marquee",
      "data-paused": options.paused === true ? "" : undefined,
      "data-reverse": options.reverse === true ? "" : undefined
    })
    .onMount(Rewind())
    .children(
      set.key("set").children(...options.items),
      // The copy that closes the loop.
      set.key("copy").class("motion-reduce:hidden").attrs({
        "aria-hidden": "true",
        inert: ""
      }).children(...options.items)
    )
}
