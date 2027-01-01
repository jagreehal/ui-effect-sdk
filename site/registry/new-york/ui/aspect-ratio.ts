import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

/**
 * A box that keeps `ratio`, its width over its height, at any width. Its one
 * child fills it: `AspectRatio(h, { ratio: 16 / 9 }).children(h.img...)`.
 */
export const AspectRatio = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly ratio: number
    readonly class?: string | undefined
  }
) =>
  h.div
    .class(
      cn(
        "relative w-full overflow-hidden *:absolute *:inset-0 *:size-full *:object-cover",
        options.class
      )
    )
    .style({ aspectRatio: String(options.ratio) })
    .attr("data-slot", "aspect-ratio")
