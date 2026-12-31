// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import { Toggle } from "ui-effect-sdk/toggle"

/**
 * The state around a `ToggleButton`:
 * `Toggle(h).pipe(Toggle.pressed(model.bold, (bold) => Message.ToggledBold({ bold }))).children(ToggleButton(h).attr("aria-label", "Bold").children(Icon(h, BoldIcon)))`.
 * Register its elements once: `import "@ui-sdk/web/toggle"`.
 */
export { Toggle }

const variants = {
  default: "bg-transparent",
  outline: "border-input border bg-transparent"
} as const

const sizes = {
  default: "h-8 min-w-8 px-2.5",
  sm:
    "h-7 min-w-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] [&_svg:not([class*='size-'])]:size-3.5",
  lg: "h-9 min-w-9 px-2.5"
} as const

export interface ToggleButtonOptions {
  readonly class?: string | undefined
  readonly variant?: keyof typeof variants | undefined
  readonly size?: keyof typeof sizes | undefined
}

/** The styled native button. Name it with text or an `aria-label` that stays the same in both states. */
export const ToggleButton = <Msg>(
  h: Html.H<Msg>,
  options: ToggleButtonOptions = {}
) =>
  h.button
    .class(
      cn(
        "group/toggle hover:bg-muted hover:text-foreground data-pressed:bg-muted focus-visible:border-ring focus-visible:ring-ring/50 inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg text-sm font-medium whitespace-nowrap select-none touch-manipulation active:translate-y-px transition-[color,background-color,border-color,box-shadow,translate] outline-none focus-visible:z-10 focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        variants[options.variant ?? "default"],
        sizes[options.size ?? "default"],
        options.class
      )
    )
    .attr("type", "button")
