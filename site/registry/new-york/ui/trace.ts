// MIT License, Copyright (c) 2026 Shadcn Labs.
import { Icon } from "@/registry/new-york/lib/icon"
import { ChevronRightIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/registry/new-york/ui/collapsible"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

/** `Collapsible.open` binds a step to the Model. Register its elements once: `import "@ui-sdk/web/collapsible"`. */
export { Collapsible as TraceCollapsible }

interface ClassOption {
  readonly class?: string | undefined
}

/** The steps an agent took, one line each. */
export const Trace = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("flex w-full min-w-0 flex-col gap-2", options.class)).attr(
    "data-slot",
    "trace"
  )

/** `running` pulses, `error` turns red, `pending` fades. */
export type TraceStatus = "running" | "done" | "error" | "pending"

/** One step: an icon, a title and a muted detail. */
export const TraceLine = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly status?: TraceStatus | undefined } = {}
) =>
  h.span
    .class(
      cn(
        "text-muted-foreground relative flex w-fit max-w-full min-w-0 items-center gap-2 text-sm transition-colors after:absolute after:inset-x-0 after:-inset-y-1 data-[status=error]:text-destructive data-[status=pending]:opacity-60 data-[status=running]:animate-pulse motion-reduce:data-[status=running]:animate-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        options.class
      )
    )
    .attrs({
      "data-slot": "trace-line",
      "data-status": options.status ?? "done"
    })

export const TraceTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.class(cn("min-w-0 truncate", options.class))

export const TraceDescription = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.span.class(
    cn("text-muted-foreground/70 shrink-0 tabular-nums", options.class)
  )

/** The line that opens a step: `TraceTrigger(h, TraceLine(h)...)`, with its chevron. */
export const TraceTrigger = <Msg>(h: Html.H<Msg>, line: View.Content<Msg>) =>
  CollapsibleTrigger(h)(
    h.button
      .class(
        "group/trace hover:text-foreground focus-visible:ring-ring/50 text-muted-foreground flex w-fit max-w-full min-w-0 cursor-pointer items-center gap-1 rounded-md text-start outline-none focus-visible:ring-3"
      )
      .attr("type", "button")
      .children(
        line,
        Icon(h, ChevronRightIcon, {
          class:
            "size-4 shrink-0 transition-transform group-aria-expanded/trace:rotate-90 motion-reduce:transition-none rtl:rotate-180 rtl:group-aria-expanded/trace:rotate-90"
        })
      )
  )

/** A step's details, on a rule under its line. */
export const TraceContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  CollapsibleContent(h, {
    class: cn(
      "text-muted-foreground ms-2 mt-2 mb-1 min-w-0 space-y-2 border-s ps-4 text-sm leading-relaxed wrap-break-word",
      options.class
    )
  })

/**
 * A step your Model opens and closes: `line`, then what's under it:
 * `TraceFold(h, { line: TraceLine(h)..., open: model.open, onToggle: (open) => Message.ToggledStep({ open }) }, h.p("..."))`.
 */
export const TraceFold = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly line: View.Content<Msg>
    readonly open: boolean
    readonly onToggle: (open: boolean) => Msg
  },
  ...content: View.Children<Msg, never>
) =>
  Collapsible(h)
    .pipe(Collapsible.open(options.open, options.onToggle))
    .children(
      TraceTrigger(h, options.line),
      TraceContent(h, {
        class: options.open ? "not-[:defined]:block" : undefined
      }).children(...content)
    )
