import { HintArrow } from "@/registry/new-york/ui/hint"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/registry/new-york/ui/tooltip"
import type { Html } from "effect/ui/html"

/**
 * A tooltip that a press opens and closes, so touch screens get it too. Hover and focus still work:
 * `ToggleTooltip(h).children(ToggleTooltipTrigger(h)(Button(h, { size: "icon" }).attr("aria-label", "About fees")...), ToggleTooltipContent(h, { text: "Paid once a year." }))`.
 * Register its elements once: `import "@ui-sdk/web/tooltip"`.
 */
export const ToggleTooltip = <Msg>(h: Html.H<Msg>) =>
  Tooltip(h).attr("toggleable", "")

export { TooltipTrigger as ToggleTooltipTrigger }

/** The note. Keep it to plain text: a link inside can't be reached. */
export const ToggleTooltipContent = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    readonly text: string
  }
) =>
  TooltipContent(h, { class: options.class })
    .attr("side-offset", "8")
    .children(options.text, HintArrow(h))
