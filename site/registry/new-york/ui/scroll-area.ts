// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  ScrollArea as ScrollAreaElement,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport
} from "ui-effect-sdk/scroll-area"

const bar = <Msg>(h: Html.H<Msg>, orientation: "horizontal" | "vertical") =>
  ScrollAreaScrollbar(h)
    .key(orientation)
    .attr("orientation", orientation)
    .class(
      "z-10 flex touch-none p-px opacity-0 transition-opacity select-none data-visible:opacity-100 motion-reduce:transition-none data-[orientation=horizontal]:h-2.5 data-[orientation=vertical]:w-2.5 data-[orientation=vertical]:flex-col"
    )
    .children(
      ScrollAreaThumb(h).class(
        "bg-foreground/20 hover:bg-foreground/35 data-dragging:bg-foreground/35 relative block rounded-full transition-colors motion-reduce:transition-none"
      )
    )

/**
 * A box that scrolls its children. Its class sizes it, and `label` names it:
 * `ScrollArea(h, { label: "Tags", class: "h-72 w-48 rounded-md border" }).children(...)`.
 * `orientation` picks the scrollbars. Register its elements once: `import "@ui-sdk/web/scroll-area"`.
 */
export const ScrollArea = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    readonly label: string
    readonly orientation?: "vertical" | "horizontal" | "both" | undefined
  }
) => {
  const { orientation = "vertical" } = options

  return ScrollAreaContent(h).class("block").forward((content) =>
    ScrollAreaElement(h)
      .class(cn("relative block overflow-hidden", options.class))
      .children(
        ScrollAreaViewport(h)
          .key("viewport")
          .class(
            "focus-visible:ring-ring/50 block size-full rounded-[inherit] outline-none focus-visible:ring-3 focus-visible:ring-inset"
          )
          .attrs({ role: "region", "aria-label": options.label })
          .children(content),
        orientation !== "horizontal" && bar(h, "vertical"),
        orientation !== "vertical" && bar(h, "horizontal"),
        orientation === "both" && ScrollAreaCorner(h).key("corner")
      )
  )
}
