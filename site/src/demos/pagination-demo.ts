import { Icon } from "#site/lib/icon"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  EllipsisIcon
} from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious
} from "ui-effect-sdk/pagination"

// The @ui-sdk/web entries this demo uses. The site imports them once
// hydration has started.
export const entries = ["pagination"]

const TOTAL = 230

const PAGE_SIZE = 20

const PAGES = Math.ceil(TOTAL / PAGE_SIZE)

// The first and last page, and the current page with its neighbours; null marks a gap.
const range = (page: number): ReadonlyArray<number | null> => {
  const shown = Array.from({ length: PAGES }, (_, i) => i + 1).filter((n) =>
    n === 1 || n === PAGES || Math.abs(n - page) <= 1
  )

  return shown.flatMap((
    n,
    i
  ) => (i > 0 && n - (shown[i - 1] ?? n) > 1 ? [null, n] : [n]))
}

const Message = UiSchema.TaggedEnum({
  ChangedPage: { page: Schema.Finite, source: Schema.String }
})

export const Demo = Html.component({
  name: "PaginationDemo",
  model: Schema.Struct({ page: Schema.Finite, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ page: 3, source: "none yet" }),
  update: {
    ChangedPage: ($, { page, source }) =>
      $.evolve({ page: () => page, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Pagination(h)
        .attr("aria-label", "Invoices")
        .attr("page-count", String(PAGES))
        .pipe(
          Pagination.page(
            model.page,
            (page, { source }) => Message.ChangedPage({ page, source })
          )
        )
        .children(
          PaginationList(h)(
            PaginationItem(h)(
              PaginationPrevious(h)(
                h.button.attr("type", "button").attr("data-variant", "ghost")
                  .children(
                    Icon(h, ChevronLeftIcon),
                    h.span.attr("data-slot", "visually-hidden").children(
                      "Previous"
                    )
                  )
              )
            ),
            ...range(model.page).map((n, i) =>
              n === null
                ? PaginationItem(h).key(`gap-${i}`).children(
                  PaginationEllipsis(h)(Icon(h, EllipsisIcon))
                )
                : PaginationItem(h).key(String(n)).children(
                  PaginationLink(h).attr("page", String(n)).children(
                    h.button.attr("type", "button").attr(
                      "data-variant",
                      "ghost"
                    ).children(String(n))
                  )
                )
            ),
            PaginationItem(h)(
              PaginationNext(h)(
                h.button.attr("type", "button").attr("data-variant", "ghost")
                  .children(
                    h.span.attr("data-slot", "visually-hidden").children(
                      "Next"
                    ),
                    Icon(h, ChevronRightIcon)
                  )
              )
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: page ${model.page}, invoices ${
          (model.page - 1) * PAGE_SIZE + 1
        } to ${
          Math.min(model.page * PAGE_SIZE, TOTAL)
        } of ${TOTAL}, last change from ${model.source}`
      )
    )
})
