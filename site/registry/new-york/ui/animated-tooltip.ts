import { cn } from "@/registry/new-york/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/registry/new-york/ui/tooltip"
import { Effect } from "effect"
import type { View } from "effect/ui"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"

/** Writes the pointer's place across the item, -1 to 1, to a CSS variable, so a move renders nothing. */
const TrackSwing = Mount.make(
  "AnimatedTooltip.trackSwing",
  {},
  (item: HTMLElement) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const listening = new AbortController()
        const { signal } = listening

        item.addEventListener("pointermove", (event) => {
          if (event.pointerType === "touch") {
            return
          }

          const box = item.getBoundingClientRect()
          const x = ((event.clientX - box.x) / box.width) * 2 - 1

          item.style.setProperty(
            "--animated-tooltip-x",
            Math.max(-1, Math.min(1, x)).toFixed(3)
          )
        }, { signal })
        item.addEventListener(
          "pointerleave",
          () => item.style.removeProperty("--animated-tooltip-x"),
          { signal }
        )

        return listening
      }),
      (listening) => Effect.sync(() => listening.abort())
    ).pipe(Effect.as(Component.noop))
)

/**
 * A row of overlapping people. `--animated-tooltip-tilt` and
 * `--animated-tooltip-sway` set how far the names swing. Register the
 * elements once: `import "@ui-sdk/web/tooltip"`.
 *
 * `AnimatedTooltip(h).children(AnimatedTooltipItem(h, { name, role }, h.button.attr("aria-label", name).children(...)))`
 */
export const AnimatedTooltip = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  h.ul
    .class(
      cn(
        "flex -space-x-3 [--animated-tooltip-sway:14px] [--animated-tooltip-tilt:12deg] rtl:space-x-reverse",
        options.class
      )
    )
    .attr("data-slot", "animated-tooltip")

/**
 * One person. Pass your own `<button>` or link, named with `aria-label`: its
 * hover and focus show the name and the role, and Escape hides them.
 */
export const AnimatedTooltipItem = <Msg>(
  h: Html.H<Msg>,
  options: { readonly name: string; readonly role: string },
  trigger: View.Content<Msg>
) =>
  h.li
    .class(
      "relative transition-[scale] duration-200 hover:z-10 focus-within:z-10 motion-safe:hover:scale-110"
    )
    .attr("data-slot", "animated-tooltip-item")
    .onMount(TrackSwing())
    .children(
      Tooltip(h).attrs({ delay: "0", "close-on-press": "false" }).children(
        TooltipTrigger(h)(trigger),
        TooltipContent(h, {
          class: "max-w-none overflow-visible bg-transparent p-0"
        })
          .attrs({ side: "top", "side-offset": "8" })
          .children(
            h.span
              .class(
                "bg-foreground text-background block rounded-lg px-3 py-1.5 text-center shadow-lg transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none motion-safe:transform-[translateX(calc(var(--animated-tooltip-x,0)*var(--animated-tooltip-sway)))_rotate(calc(var(--animated-tooltip-x,0)*var(--animated-tooltip-tilt)))]"
              )
              .children(
                h.span.class("block text-sm font-medium").children(
                  options.name
                ),
                " ",
                h.span.class("block text-xs opacity-75").children(options.role)
              )
          )
      )
    )
