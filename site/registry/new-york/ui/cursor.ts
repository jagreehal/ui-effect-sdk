import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

const colors = {
  primary:
    "[--cursor:var(--primary)] [--cursor-text:var(--primary-foreground)]",
  blue: "[--cursor:var(--color-blue-700)] [--cursor-text:white]",
  green: "[--cursor:var(--color-green-700)] [--cursor-text:white]",
  pink: "[--cursor:var(--color-pink-700)] [--cursor-text:white]",
  amber: "[--cursor:var(--color-amber-400)] [--cursor-text:black]"
} as const

/**
 * Someone else's pointer, at `x` and `y`, percentages of the `relative` box
 * it's in. It glides between places and lets presses through:
 *
 * `Cursor(h, { x: 40, y: 20, color: "blue" }).children(CursorPointer(h), CursorBody(h).children(CursorName(h).children("Priya")))`
 */
export const Cursor = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly x: number
    readonly y: number
    readonly color?: keyof typeof colors | undefined
  }
) =>
  h.div
    .class(
      cn(
        "pointer-events-none absolute z-10 transition-[inset-inline-start,top] duration-700 ease-out motion-reduce:transition-none",
        colors[options.color ?? "primary"],
        options.class
      )
    )
    .style({ insetInlineStart: `${options.x}%`, top: `${options.y}%` })

/** The arrow. Its tip is the exact place. */
export const CursorPointer = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).class(
    cn("block size-4 rtl:-scale-x-100", options.class)
  ).children(
    h.path.class("fill-(--cursor) stroke-background").attrs({
      d: "M1 1 15 6.5 8.7 8.7 6.5 15Z",
      "stroke-linejoin": "round"
    })
  )

/** The tag beside the arrow: a name, and a message under it if there is one. */
export const CursorBody = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn(
      "ms-3.5 flex w-max max-w-48 flex-col rounded-xl rounded-ss-sm bg-(--cursor) px-2.5 py-1 text-xs text-(--cursor-text)",
      options.class
    )
  )

export const CursorName = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.attr("dir", "auto").class(
    cn("truncate font-medium", options.class)
  )

export const CursorMessage = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => h.span.attr("dir", "auto").class(cn("truncate", options.class))
