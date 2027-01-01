// MIT License, Copyright (c) 2026 Shadcn Labs.
import type { IconData } from "@/registry/new-york/lib/icon"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  ChevronRightIcon,
  MoreHorizontalIcon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/** The trail's landmark: `Breadcrumb(h).children(BreadcrumbList(h).children(...))`. */
export const Breadcrumb = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.nav.class(cn("min-w-0", options.class)).attr("aria-label", "Breadcrumb")

/** The crumbs and the marks between them, in order. */
export const BreadcrumbList = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.ol.class(
    cn(
      "text-muted-foreground flex flex-wrap items-center gap-1.5 text-sm wrap-break-word",
      options.class
    )
  )

/** One crumb: `BreadcrumbItem(h).children(BreadcrumbLink(h).attr("href", "/").children("Home"))`. */
export const BreadcrumbItem = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => h.li.class(cn("inline-flex items-center gap-1", options.class))

/** A link to a page above: `BreadcrumbLink(h).attr("href", "/docs").children("Docs")`. */
export const BreadcrumbLink = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.a.class(
    cn(
      "hover:text-foreground focus-visible:ring-ring/50 relative rounded-sm after:absolute after:-inset-1 transition-colors outline-none focus-visible:ring-3",
      options.class
    )
  )

/** The page people are on, last in the trail: `BreadcrumbPage(h).children("Waders")`. */
export const BreadcrumbPage = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.span.class(cn("text-foreground", options.class)).attr(
    "aria-current",
    "page"
  )

/** The mark between two crumbs: a chevron, or the `icon` you pass, such as `SlashIcon`. */
export const BreadcrumbSeparator = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly icon?: IconData | undefined } = {}
) =>
  h.li
    .class(cn("[&>svg]:size-3.5", options.class))
    .attrs({ role: "presentation", "aria-hidden": "true" })
    .children(
      Icon(h, options.icon ?? ChevronRightIcon, { class: "rtl:rotate-180" })
    )

/** Three dots for the levels left out. Put it in a named button to open them in a menu. */
export const BreadcrumbEllipsis = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.span
    .class(
      cn(
        "flex size-5 items-center justify-center [&>svg]:size-4",
        options.class
      )
    )
    .attr("aria-hidden", "true")
    .children(Icon(h, MoreHorizontalIcon))
