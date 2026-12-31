// MIT License, Copyright (c) 2026 Shadcn Labs.
import { Icon } from "@/registry/new-york/lib/icon"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import type { Html } from "effect/ui/html"
import {
  Pagination as PaginationElement,
  PaginationEllipsis as PaginationEllipsisElement,
  PaginationItem,
  PaginationLink as PaginationLinkElement,
  PaginationList,
  PaginationNext as PaginationNextElement,
  PaginationPrevious as PaginationPreviousElement
} from "ui-effect-sdk/pagination"

/** Binds the page to the Model: `Pagination(h, { count: 12 }).pipe(PaginationElement.page(model.page, (page) => Message.ChangedPage({ page })))`. */
export { PaginationElement }

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The page numbers to show: the first, the last, and the current one with
 * its neighbours. `null` marks a gap. Over seven pages it always returns seven
 * places, so Previous and Next stay under the pointer.
 */
export const paginationRange = (
  page: number,
  count: number
): ReadonlyArray<number | null> => {
  const first = Math.max(2, Math.min(page - 1, count - 4))
  const last = Math.min(count - 1, Math.max(page + 1, 5))

  const shown = Array.from({ length: count }, (_, index) => index + 1).filter(
    (n) => count <= 7 || n === 1 || n === count || (n >= first && n <= last)
  )

  return shown.flatMap((n, index) =>
    index > 0 && n - (shown[index - 1] ?? n) > 1 ? [null, n] : [n]
  )
}

/** The landmark, for `count` pages. Register its elements once: `import "@ui-sdk/web/pagination"`. */
export const Pagination = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly count: number }
) =>
  PaginationElement(h)
    .class(cn("flex w-full justify-center", options.class))
    .attrs({ "aria-label": "Pagination", "page-count": String(options.count) })

/** The row of pages and steps. */
export const PaginationContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => PaginationList(h).class(cn("flex items-center gap-0.5", options.class))

/** A page's button. The current one is outlined. */
export const PaginationLink = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly page: number }
) =>
  PaginationItem(h).children(
    PaginationLinkElement(h).attr("page", String(options.page)).children(
      Button(h, {
        variant: "ghost",
        size: "icon",
        class: cn(
          "data-current:border-border data-current:bg-background dark:data-current:border-input dark:data-current:bg-input/30 tabular-nums",
          options.class
        )
      }).attr("aria-label", `Page ${options.page}`).children(
        String(options.page)
      )
    )
  )

const step =
  "data-disabled:cursor-default data-disabled:opacity-50 data-disabled:hover:bg-transparent"

interface StepOptions extends ClassOption {
  /** The word beside the arrow, hidden on a phone. `""` leaves only the arrow. */
  readonly text?: string | undefined
}

/** The step's name: the word on it, or `fallback` when only the arrow shows. */
const nameOf = (text: string | undefined, fallback: string) =>
  text === undefined || text === "" ? fallback : text

/** One page back. It does nothing on the first page. */
export const PaginationPrevious = <Msg>(
  h: Html.H<Msg>,
  options: StepOptions = {}
) =>
  PaginationItem(h).children(
    PaginationPreviousElement(h)(
      Button(h, { variant: "ghost", class: cn(step, options.class) })
        .attr("aria-label", nameOf(options.text, "Go to previous page"))
        .children(
          Icon(h, ChevronLeftIcon, { class: "rtl:rotate-180" }),
          options.text !== "" &&
            h.span.class("hidden sm:block").children(options.text ?? "Previous")
        )
    )
  )

/** One page on. It does nothing on the last page. */
export const PaginationNext = <Msg>(
  h: Html.H<Msg>,
  options: StepOptions = {}
) =>
  PaginationItem(h).children(
    PaginationNextElement(h)(
      Button(h, { variant: "ghost", class: cn(step, options.class) })
        .attr("aria-label", nameOf(options.text, "Go to next page"))
        .children(
          options.text !== "" &&
            h.span.class("hidden sm:block").children(options.text ?? "Next"),
          Icon(h, ChevronRightIcon, { class: "rtl:rotate-180" })
        )
    )
  )

/** Three dots for a `null` in `paginationRange`. */
export const PaginationEllipsis = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  PaginationItem(h).children(
    PaginationEllipsisElement(h).class(
      cn("flex size-8 items-center justify-center", options.class)
    ).children(Icon(h, MoreHorizontalIcon, { class: "size-4" }))
  )
