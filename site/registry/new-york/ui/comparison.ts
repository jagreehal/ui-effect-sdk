import { Icon } from "@/registry/new-york/lib/icon"
import { GripVerticalIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * Two versions of a picture in one frame, split at `value` percent from the
 * start edge. The number is your Model's:
 *
 * `Comparison(h, { value: model.split }).children(ComparisonItem(h, { side: "start" }).children(before), ComparisonItem(h, { side: "end" }).children(after), ComparisonHandle(h, { value: model.split }).attr("aria-label", "Before and after").on("input", ({ value }) => Message.MovedDivider({ split: Number(value) })))`
 */
export const Comparison = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly value: number }
) =>
  h.div
    .class(
      cn(
        "has-focus-visible:ring-ring/50 relative aspect-video w-full overflow-hidden rounded-xl select-none has-focus-visible:ring-3",
        options.class
      )
    )
    .style({ "--split": `${options.value}%` })

const sides = {
  start:
    "[clip-path:inset(0_calc(100%-var(--split))_0_0)] rtl:[clip-path:inset(0_0_0_calc(100%-var(--split)))]",
  end:
    "[clip-path:inset(0_0_0_var(--split))] rtl:[clip-path:inset(0_var(--split)_0_0)]"
} as const

/** One version, filling the frame: an image, or any layout. */
export const ComparisonItem = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly side: keyof typeof sides }
) =>
  h.div.class(
    cn(
      "absolute inset-0 [&>img]:size-full [&>img]:object-cover",
      sides[options.side],
      options.class
    )
  )

/**
 * The divider. It's a native range over the whole frame, so a press or drag
 * anywhere moves it, a finger still scrolls the page up and down, and the
 * browser brings the keys. Name it with `aria-label`. Put it last.
 */
export const ComparisonHandle = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly value: number }
) =>
  h.input
    .class(
      "peer absolute inset-0 z-10 m-0 size-full cursor-ew-resize touch-pan-y appearance-none bg-transparent opacity-0 [&::-moz-range-thumb]:h-full [&::-moz-range-thumb]:w-px [&::-moz-range-thumb]:border-0 [&::-webkit-slider-runnable-track]:h-full [&::-webkit-slider-thumb]:h-full [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none"
    )
    .attrs({
      type: "range",
      min: "0",
      max: "100",
      step: "1",
      "aria-valuetext": `${options.value}%`
    })
    .value(String(options.value))
    .forward((input) =>
      h.div.class("absolute inset-0").children(
        input,
        h.div.attr("aria-hidden", "true").class(
          cn(
            "bg-background peer-focus-visible:[&>span]:ring-ring pointer-events-none absolute inset-y-0 start-(--split) w-1 -translate-x-1/2 peer-focus-visible:[&>span]:ring-2 rtl:translate-x-1/2",
            options.class
          )
        ).children(
          h.span.class(
            "bg-background text-foreground absolute top-1/2 left-1/2 grid h-6 w-4 -translate-1/2 place-items-center rounded-sm shadow-sm"
          ).children(Icon(h, GripVerticalIcon, { class: "size-3" }))
        )
      )
    )
