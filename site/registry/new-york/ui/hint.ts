import { cn } from "@/registry/new-york/lib/utils"
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger
} from "@/registry/new-york/ui/tooltip"
import type { Html } from "effect/ui/html"

/**
 * A tooltip that describes a control that already has a name, at once:
 * `Hint(h).children(HintTrigger(h)(Button(h).children("Publish")), HintContent(h, { text: "Everyone can read it." }))`.
 * Bind `Tooltip.open` when the Model should open it. Register its elements once: `import "@ui-sdk/web/tooltip"`.
 */
export const Hint = <Msg>(h: Html.H<Msg>) =>
  Tooltip(h).attrs({ delay: "0", type: "description" })

export { TooltipTrigger as HintTrigger }

/** The tooltip's arrow, on whichever side it ended up. */
export const HintArrow = <Msg>(h: Html.H<Msg>) =>
  TooltipArrow(h).class(
    "bg-foreground block size-2.5 rotate-45 rounded-[2px] data-[side=bottom]:-top-1 data-[side=left]:-right-1 data-[side=right]:-left-1 data-[side=top]:-bottom-1"
  )

/** The note, above its control unless `.attr("side", "right")` moves it. `class: "w-60"` wraps a long one. */
export const HintContent = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    readonly text: string
  }
) =>
  TooltipContent(h, { class: cn("overflow-visible", options.class) })
    .attr("side-offset", "8")
    .children(options.text, HintArrow(h))
