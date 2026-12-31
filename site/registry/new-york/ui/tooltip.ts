import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  Tooltip,
  TooltipArrow,
  TooltipContent as TooltipContentElement,
  TooltipTrigger
} from "ui-effect-sdk/tooltip"

/**
 * `Tooltip(h).children(TooltipTrigger(h)(Button(h)...), TooltipContent(h).children("Save"))`.
 * Bind `Tooltip.open` when the Model should know it's open; without it, ui-sdk keeps the state.
 * Register its elements once: `import "@ui-sdk/web/tooltip"`.
 */
export { Tooltip, TooltipArrow, TooltipTrigger }

/** The label, above its trigger unless `.attr("side", "bottom")` moves it. */
export const TooltipContent = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  TooltipContentElement(h).class(
    cn(
      "bg-foreground text-background z-50 w-fit max-w-xs rounded-md px-3 py-1.5 text-xs text-balance origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none not-[:defined]:hidden",
      options.class
    )
  )
