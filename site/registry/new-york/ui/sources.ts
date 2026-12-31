import { Icon } from "@/registry/new-york/lib/icon"
import { ArrowUpRightIcon, GlobeIcon } from "@/registry/new-york/lib/icons"
import {
  Trace,
  TraceCollapsible,
  TraceContent,
  TraceLine,
  TraceTitle,
  TraceTrigger
} from "@/registry/new-york/ui/trace"
import type { Html } from "effect/ui/html"

export interface Source {
  readonly url: string
  /** The page's title. Its host stands in when there is none. */
  readonly title?: string | undefined
}

/**
 * The pages a reply drew on, as a "Used 3 sources" line that opens into a
 * link to each: `Sources(h, { sources: turn.sources })`. A page cited twice
 * counts once, and a reply with no sources gets no line.
 * Register its elements once: `import "@ui-sdk/web/collapsible"`.
 */
export const Sources = <Msg>(
  h: Html.H<Msg>,
  options: { readonly sources: ReadonlyArray<Source> }
) => {
  const sources = options.sources.filter((source, index, all) =>
    all.findIndex(({ url }) => url === source.url) === index
  )

  return sources.length === 0
    ? null
    : TraceCollapsible(h).class("block w-full").children(
      TraceTrigger(
        h,
        TraceLine(h).children(
          Icon(h, GlobeIcon),
          TraceTitle(h).children(
            sources.length === 1
              ? "Used 1 source"
              : `Used ${sources.length} sources`
          )
        )
      ),
      TraceContent(h).children(
        Trace(h, { class: "gap-1" }).children(
          sources.map(({ title, url }) =>
            h.a
              .key(url)
              .class(
                "hover:text-foreground focus-visible:ring-ring/50 flex w-fit max-w-full min-w-0 items-center gap-1.5 rounded-sm outline-none focus-visible:ring-3 [&_svg]:size-3.5 [&_svg]:shrink-0"
              )
              .attrs({
                href: url,
                target: "_blank",
                rel: "noopener noreferrer"
              })
              .children(
                TraceTitle(h).children(
                  title ??
                    (URL.canParse(url) ? new URL(url).hostname : url)
                ),
                h.span.class("sr-only").children("(opens in a new tab)"),
                Icon(h, ArrowUpRightIcon)
              )
          )
        )
      )
    )
}
