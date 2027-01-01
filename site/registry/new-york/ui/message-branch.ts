import { Icon } from "@/registry/new-york/lib/icon"
import {
  ChevronLeftIcon,
  ChevronRightIcon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import type { Html } from "effect/ui/html"

/**
 * Arrows and a "2 of 3" count that flip between a message's versions. Your
 * Model holds the versions and the shown one's `index`, from 0:
 * `MessageBranch(h, { index: model.shown, count: model.replies.length, onChange: (index) => Message.ChoseReply({ index }) })`.
 * With one version there is nothing to flip, so it draws nothing. The arrows wrap.
 */
export const MessageBranch = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly index: number
    readonly count: number
    readonly onChange: (index: number) => Msg
    readonly class?: string | undefined
  }
) => {
  const { count, index, onChange } = options

  return count < 2 ? null : h.div
    .class(cn("flex items-center", options.class))
    .attrs({ role: "group", "aria-label": "Versions" })
    .children(
      Button(h, { variant: "ghost", size: "icon-xs" })
        .attr("aria-label", "Previous version")
        .on("click", onChange((index - 1 + count) % count))
        .children(Icon(h, ChevronLeftIcon, { class: "rtl:rotate-180" })),
      h.span
        .class(
          "text-muted-foreground px-1 text-xs font-medium whitespace-nowrap tabular-nums"
        )
        .attr("aria-live", "polite")
        .children(`${index + 1} of ${count}`),
      Button(h, { variant: "ghost", size: "icon-xs" })
        .attr("aria-label", "Next version")
        .on("click", onChange((index + 1) % count))
        .children(Icon(h, ChevronRightIcon, { class: "rtl:rotate-180" }))
    )
}
