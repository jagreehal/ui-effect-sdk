import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

const placements = {
  "top-start":
    "start-0 top-0 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2",
  "top-center":
    "start-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2",
  "top-end":
    "end-0 top-0 translate-x-1/2 -translate-y-1/2 rtl:-translate-x-1/2",
  "middle-start":
    "start-0 top-1/2 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2",
  "middle-center":
    "start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2",
  "middle-end":
    "end-0 top-1/2 translate-x-1/2 -translate-y-1/2 rtl:-translate-x-1/2",
  "bottom-start":
    "start-0 bottom-0 -translate-x-1/2 translate-y-1/2 rtl:translate-x-1/2",
  "bottom-center":
    "start-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 rtl:translate-x-1/2",
  "bottom-end":
    "end-0 bottom-0 translate-x-1/2 translate-y-1/2 rtl:-translate-x-1/2"
} as const

export type FloatPlacement = keyof typeof placements

/**
 * Sits half outside a corner or edge of its `relative` parent:
 * `h.div.class("relative w-fit").children(Button(h)..., Float(h).children(Badge(h).children("3")))`.
 * Say what a count means in the control's own name and hide the Float with
 * `aria-hidden`, unless it holds a control.
 */
export const Float = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** `top-end` by default. */
    readonly placement?: FloatPlacement | undefined
  } = {}
) =>
  h.div
    .class(
      cn(
        "absolute z-10 flex w-max items-center justify-center",
        placements[options.placement ?? "top-end"],
        options.class
      )
    )
    .attr("data-slot", "float")
