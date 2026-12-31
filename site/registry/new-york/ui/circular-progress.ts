import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import { Progress, ProgressLabel, ProgressValue } from "ui-effect-sdk/progress"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * A ring that fills clockwise from the top. `size` and `thickness` are in
 * pixels, and `null` means nobody knows how far it is:
 * `CircularProgress(h, { value: 40, size: 66 }).attr("aria-label", "Upload").children(CircularProgressValue(h))`.
 * Register its elements once: `import "@ui-sdk/web/progress"`.
 */
export const CircularProgress = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly value: number | null
    readonly min?: number | undefined
    readonly max?: number | undefined
    readonly size?: number | undefined
    readonly thickness?: number | undefined
  }
) => {
  const { max = 100, min = 0, size = 40, thickness = 4, value } = options

  const share = value === null
    ? 0.3
    : Math.min(Math.max((value - min) / (max - min), 0), 1)

  const circle = h.circle.attrs({
    cx: String(size / 2),
    cy: String(size / 2),
    r: String((size - thickness) / 2),
    fill: "none",
    "stroke-width": String(thickness)
  })

  return Progress(h)
    .class(
      cn(
        "relative inline-grid shrink-0 place-items-center text-sm",
        options.class
      )
    )
    .attrs({
      value: value === null ? undefined : String(value),
      min: String(min),
      max: String(max)
    })
    .children(
      h.svg
        .key("ring")
        .class(
          cn(
            "col-start-1 row-start-1 -rotate-90",
            value === null &&
              "animate-[circular-progress-turn_1s_linear_infinite] motion-reduce:animate-none"
          )
        )
        .attrs({
          width: String(size),
          height: String(size),
          viewBox: `0 0 ${size} ${size}`,
          "aria-hidden": "true"
        })
        .children(
          circle.class("stroke-muted"),
          circle
            .class(
              "stroke-primary transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none"
            )
            .attrs({
              pathLength: "100",
              "stroke-dasharray": "100",
              "stroke-dashoffset": String(100 - share * 100),
              // A round cap would draw a dot at 0.
              "stroke-linecap": share === 0 ? "butt" : "round"
            })
        )
    )
}

/** The percentage, inside the ring. Give it children to say it your own way. */
export const CircularProgressValue = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  ProgressValue(h).class(
    cn(
      "col-start-1 row-start-1 text-xs font-medium tabular-nums",
      options.class
    )
  )

/** A caption under the ring. It names the ring for screen readers. */
export const CircularProgressLabel = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  ProgressLabel(h).class(
    cn("text-muted-foreground row-start-2 mt-2", options.class)
  )
