import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface TargetOption {
  readonly class?: string | undefined
  /** The content's id, the same on both parts. */
  readonly id?: string | undefined
}

/**
 * A link that is hidden until it has focus. Put it first in the page, before
 * the header: `SkipNavLink(h).children("Skip to content")`. It is a plain
 * in-page link, so it works before any script has run.
 */
export const SkipNavLink = <Msg>(
  h: Html.H<Msg>,
  options: TargetOption = {}
) =>
  h.a
    .class(
      cn(
        "focus:bg-primary focus:text-primary-foreground focus:ring-ring/50 sr-only outline-none focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-md focus:ring-3",
        options.class
      )
    )
    .attr("href", `#${options.id ?? "skip-nav-content"}`)

/** Where the link lands, around the page's own content. Tab skips it, but the link can focus it. */
export const SkipNavContent = <Msg>(
  h: Html.H<Msg>,
  options: TargetOption = {}
) =>
  h.div.class(cn("scroll-mt-20 outline-none", options.class)).attrs({
    id: options.id ?? "skip-nav-content",
    tabindex: "-1"
  })
