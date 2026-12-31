// Register the elements once, at your app's entry point: import "@ui-sdk/web/pagination"
import { Icon } from "@/registry/new-york/lib/icon"
import { ChevronRightIcon, InboxIcon } from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import { Direction } from "@/registry/new-york/ui/direction"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle
} from "@/registry/new-york/ui/item"
import {
  Pagination,
  PaginationContent,
  PaginationElement,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from "@/registry/new-york/ui/pagination"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { NavigationLinks } from "effect/ui/kit"

const text = {
  ltr: {
    lang: "en",
    nav: "Library",
    pages: ["Books", "Films", "Maps"],
    title: "Three books are due",
    description: "Bring them back by Thursday.",
    previous: "Previous",
    next: "Next"
  },
  rtl: {
    lang: "ar",
    nav: "المكتبة",
    pages: ["كتب", "أفلام", "خرائط"],
    title: "ثلاثة كتب مستحقة",
    description: "أعدها قبل يوم الخميس.",
    previous: "السابق",
    next: "التالي"
  }
}

const DirectionDemoMessage = UiSchema.TaggedEnum({
  ToggledDirection: {},
  ChoseShelf: { shelf: Schema.Number },
  ChangedPage: { page: Schema.Number }
})

export const DirectionDemo = Html.component({
  name: "DirectionDemo",
  model: Schema.Struct({
    direction: Schema.Literals(["ltr", "rtl"]),
    shelf: Schema.Number,
    page: Schema.Number
  }),
  message: DirectionDemoMessage
}).make({
  init: () => ({ direction: "rtl" as const, shelf: 0, page: 1 }),
  update: {
    ToggledDirection: ($) =>
      $.evolve({
        direction: (direction) => (direction === "ltr" ? "rtl" : "ltr")
      }),
    ChoseShelf: ($, { shelf }) => $.evolve({ shelf: () => shelf }),
    ChangedPage: ($, { page }) => $.evolve({ page: () => page })
  },
  view: (h, model) => {
    const words = text[model.direction]

    return h.div.class("flex w-full max-w-sm flex-col gap-4").children(
      h.div.class("flex items-center justify-between gap-3").children(
        h.output.class("text-muted-foreground text-sm").children(
          model.direction === "rtl"
            ? "Right to left: the Left arrow key goes on."
            : "Left to right: the Right arrow key goes on."
        ),
        Button(h, { variant: "outline", size: "sm" })
          .on("click", DirectionDemoMessage.ToggledDirection())
          .children(model.direction === "rtl" ? "English" : "العربية")
      ),
      Direction(h, {
        class: "flex flex-col gap-4 rounded-xl border p-4",
        direction: model.direction,
        children: [
          NavigationLinks(h, {
            view: (navigationLinks) =>
              navigationLinks.root(
                h.nav.attrs({ "aria-label": words.nav, lang: words.lang })
              ).children(
                navigationLinks.list(h.ul.class("flex gap-1 text-sm")).children(
                  words.pages.map((page, shelf) =>
                    navigationLinks.item(h.li.key(String(shelf))).children(
                      navigationLinks.link({
                        element: h.a
                          .class(
                            "text-muted-foreground hover:bg-muted focus-visible:ring-ring/50 data-active:bg-muted data-active:text-foreground block rounded-md px-2.5 py-1 outline-none focus-visible:ring-3"
                          )
                          .attr("href", "#")
                          .on(
                            "click",
                            DirectionDemoMessage.ChoseShelf({ shelf }),
                            { preventDefault: true }
                          ),
                        active: model.shelf === shelf
                      }).children(page)
                    )
                  )
                )
              )
          }),
          Item(h, { variant: "muted" }).attr("lang", words.lang).children(
            ItemMedia(h, { variant: "icon" }).children(Icon(h, InboxIcon)),
            ItemContent(h).children(
              ItemTitle(h).children(words.title),
              ItemDescription(h, { class: "text-start" }).children(
                words.description
              )
            ),
            ItemActions(h).children(
              Icon(h, ChevronRightIcon, { class: "size-4 rtl:rotate-180" })
            )
          ),
          Pagination(h, { count: 3 }).attr("lang", words.lang).pipe(
            PaginationElement.page(
              model.page,
              (page) => DirectionDemoMessage.ChangedPage({ page })
            )
          ).children(
            PaginationContent(h).children(
              PaginationPrevious(h, { text: words.previous }).key("previous"),
              [1, 2, 3].map((page) =>
                PaginationLink(h, { page }).key(String(page))
              ),
              PaginationNext(h, { text: words.next }).key("next")
            )
          )
        ]
      })
    )
  }
})
