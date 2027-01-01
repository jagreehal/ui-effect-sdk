import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  HoverCard,
  HoverCardContent as HoverCardContentElement,
  HoverCardTrigger
} from "ui-effect-sdk/hover-card"

/**
 * `HoverCard(h).children(HoverCardTrigger(h)(h.a...), HoverCardContent(h).children(...))`.
 * Bind `HoverCard.open` when the Model should know it's open; without it, ui-sdk keeps the state.
 * Register its elements once: `import "@ui-sdk/web/hover-card"`.
 */
export { HoverCard, HoverCardTrigger }

/** The card, below its link unless `.attr("side", "top")` moves it. */
export const HoverCardContent = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  HoverCardContentElement(h).class(
    cn(
      "bg-popover text-popover-foreground ring-foreground/10 z-50 block w-64 max-w-[calc(100vw-1rem)] rounded-lg p-2.5 text-start text-sm shadow-md ring-1 outline-none origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none not-[:defined]:hidden [&[hidden]]:hidden",
      options.class
    )
  )
