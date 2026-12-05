// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/pagination"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const PaginationPageSchema = Schema.Finite

const PaginationElement = Html.customElement({
  tag: "ui-pagination",
  properties: {
    page: PaginationPageSchema
  },
  events: {
    /** Runs when the page wants to change: a page link (`"item-press"`), the Previous, Next, First or Last part, or a controller (`"imperative"`). `event.preventDefault()` keeps the page, and stops a link from navigating. */
    "pagechange": change(PaginationPageSchema)
  }
})

/**
 * Navigate pages with buttons, links, or your router.
 *
 * @stability experimental
 */
export const Pagination = Object.assign(PaginationElement, {
  /**
   * Binds `page` to the Model: `Pagination(h).pipe(Pagination.page(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  page: controlled<"page", "pagechange", typeof PaginationPageSchema.Type>(
    "page",
    "pagechange"
  )
})

/**
 * Part of `<ui-pagination>`.
 *
 * @stability experimental
 */
export const PaginationList = Html.customElement({ tag: "ui-pagination-list" })

/**
 * Part of `<ui-pagination>`.
 *
 * @stability experimental
 */
export const PaginationItem = Html.customElement({ tag: "ui-pagination-item" })

/**
 * Part of `<ui-pagination>`.
 *
 * @stability experimental
 */
export const PaginationLink = Html.customElement({ tag: "ui-pagination-link" })

/**
 * Part of `<ui-pagination>`.
 *
 * @stability experimental
 */
export const PaginationPrevious = Html.customElement({
  tag: "ui-pagination-previous"
})

/**
 * Part of `<ui-pagination>`.
 *
 * @stability experimental
 */
export const PaginationNext = Html.customElement({ tag: "ui-pagination-next" })

/**
 * Part of `<ui-pagination>`.
 *
 * @stability experimental
 */
export const PaginationFirst = Html.customElement({
  tag: "ui-pagination-first"
})

/**
 * Part of `<ui-pagination>`.
 *
 * @stability experimental
 */
export const PaginationLast = Html.customElement({ tag: "ui-pagination-last" })

/**
 * Part of `<ui-pagination>`.
 *
 * @stability experimental
 */
export const PaginationEllipsis = Html.customElement({
  tag: "ui-pagination-ellipsis"
})
