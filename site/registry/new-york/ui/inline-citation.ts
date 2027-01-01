import { cn } from "@/registry/new-york/lib/utils"
import { buttonClass } from "@/registry/new-york/ui/button"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger
} from "@/registry/new-york/ui/hover-card"
import type { Html } from "effect/ui/html"

/**
 * A chip after the sentence it backs, named after the source's site. It links
 * to the page, and hovering or focusing it previews the page's title:
 * `h.p("Glass can be recycled forever. ", InlineCitation(h, { url, title, description }))`.
 * Register its elements once: `import "@ui-sdk/web/hover-card"`.
 */
export const InlineCitation = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly url: string
    readonly title: string
    readonly description: string
    readonly class?: string | undefined
  }
) => {
  // A url with no scheme, such as "example.com/a", names itself.
  const host = URL.canParse(options.url)
    ? new URL(options.url).hostname.replace(/^www\./, "")
    : options.url

  const link = {
    href: options.url,
    target: "_blank",
    rel: "noopener noreferrer"
  }

  return HoverCard(h).attrs({ delay: "200", "close-delay": "150" }).children(
    HoverCardTrigger(h)(
      h.a
        .class(
          buttonClass({
            variant: "secondary",
            size: "xs",
            class: cn(
              "relative h-5 px-1.5 align-baseline after:absolute after:-inset-y-1 after:inset-x-0",
              options.class
            )
          })
        )
        .attrs(link)
        .children(
          host,
          h.span.class("sr-only").children(" (opens in a new tab)")
        )
    ),
    HoverCardContent(h, {
      class:
        "flex max-w-[calc(100vw-1rem)] flex-col gap-1 p-3 text-start leading-normal"
    })
      .children(
        h.a
          .class(
            "focus-visible:ring-ring/50 w-fit rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3"
          )
          .attrs(link)
          .children(options.title),
        h.span.class("text-muted-foreground").children(options.description),
        h.span.class("text-muted-foreground text-xs").children(host)
      )
  )
}
