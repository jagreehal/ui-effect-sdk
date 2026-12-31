import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

const marks = {
  plus:
    "before:bg-foreground/60 after:bg-foreground/60 before:absolute before:inset-y-0 before:start-1/2 before:w-px after:absolute after:inset-x-0 after:top-1/2 after:h-px size-[9px]",
  dot: "bg-foreground/60 size-[5px] rounded-full",
  square: "bg-background border-foreground/40 size-[7px] border"
} as const

const corners = [
  "-start-px -top-px -translate-1/2 rtl:translate-x-1/2",
  "end-0 -top-px translate-x-1/2 -translate-y-1/2 rtl:-translate-x-1/2",
  "-start-px bottom-0 -translate-x-1/2 translate-y-1/2 rtl:translate-x-1/2",
  "bottom-0 end-0 translate-1/2 rtl:-translate-x-1/2"
] as const

const side = "absolute -inset-y-(--guides-extend) border-s"

const rule = "absolute -inset-x-(--guides-extend) border-t"

const gutter =
  "absolute inset-y-0 w-(--guides-gutter) bg-[repeating-linear-gradient(-45deg,var(--border)_0_1px,transparent_1px_6px)]"

/**
 * Hairlines along the edges of a `relative` parent, as its first child:
 * `h.section.class("relative p-8").children(Guides(h), ...)`. `--guides-extend`
 * runs the lines past the corners, and `--guides-gutter` sets how wide a
 * hatched gutter is.
 */
export const Guides = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    readonly dashed?: boolean | undefined
    /** What sits where the lines cross: `plus` by default. */
    readonly mark?: keyof typeof marks | "none" | undefined
    /** The lines across: both by default. Stacked sections draw only their `top`. */
    readonly rules?: "both" | "top" | undefined
    /** Hatches a band inside each side line. */
    readonly gutter?: boolean | undefined
  } = {}
) => {
  const { dashed = false, mark = "plus", rules = "both" } = options

  return h.div
    .class(
      cn(
        "border-border pointer-events-none absolute inset-0 [--guides-extend:1rem] [--guides-gutter:1.5rem] *:border-inherit",
        dashed && "*:border-dashed",
        options.class
      )
    )
    .attrs({ "aria-hidden": "true", "data-slot": "guides" })
    .children(
      h.span.class(side, "-start-px"),
      h.span.class(side, "-end-px"),
      h.span.class(rule, "-top-px"),
      rules === "both" && h.span.class(rule, "-bottom-px"),
      options.gutter === true && h.span.class(gutter, "start-0 border-e"),
      options.gutter === true && h.span.class(gutter, "end-0 border-s"),
      ...corners.slice(0, rules === "both" ? 4 : 2).map((corner, index) =>
        mark !== "none"
        && h.span.key(`mark-${index}`).class("absolute", corner, marks[mark])
      )
    )
}
