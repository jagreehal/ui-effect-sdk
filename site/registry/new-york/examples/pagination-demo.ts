// Register the elements once, at your app's entry point: import "@ui-sdk/web/pagination"
import {
  Pagination,
  PaginationContent,
  PaginationElement,
  PaginationEllipsis,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  paginationRange
} from "@/registry/new-york/ui/pagination"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const TOTAL = 236

const PER_PAGE = 20

const PAGES = Math.ceil(TOTAL / PER_PAGE)

const PaginationDemoMessage = UiSchema.TaggedEnum({
  ChangedPage: { page: Schema.Number }
})

export const PaginationDemo = Html.component({
  name: "PaginationDemo",
  model: Schema.Struct({ page: Schema.Number }),
  message: PaginationDemoMessage
}).make({
  init: () => ({ page: 2 }),
  update: {
    ChangedPage: ($, { page }) => $.evolve({ page: () => page })
  },
  view: (h, { page }) => {
    const bind = PaginationElement.page(
      page,
      (next) => PaginationDemoMessage.ChangedPage({ page: next })
    )

    return h.div.class("flex w-full flex-col items-center gap-8").children(
      Pagination(h, { count: PAGES }).pipe(bind).children(
        PaginationContent(h).children(
          PaginationPrevious(h).key("previous"),
          paginationRange(page, PAGES).map((n, index) =>
            n === null
              ? PaginationEllipsis(h).key(`gap-${index}`)
              : PaginationLink(h, { page: n }).key(String(n))
          ),
          PaginationNext(h).key("next")
        )
      ),
      h.div.class("flex w-full max-w-sm items-center justify-between gap-4")
        .children(
          h.output.class("text-muted-foreground text-sm tabular-nums").children(
            `Orders ${(page - 1) * PER_PAGE + 1} to ${
              Math.min(page * PER_PAGE, TOTAL)
            } of ${TOTAL}`
          ),
          Pagination(h, { count: PAGES, class: "w-fit" })
            .attr("aria-label", "Orders, arrows only")
            .pipe(bind)
            .children(
              PaginationContent(h).children(
                PaginationPrevious(h, { text: "" }),
                PaginationNext(h, { text: "" })
              )
            )
        )
    )
  }
})
