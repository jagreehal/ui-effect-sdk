// Register the elements once, at your app's entry point: import "@ui-sdk/web/navigation-menu"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuElement,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport
} from "@/registry/new-york/ui/navigation-menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const visit = [
  {
    title: "Opening hours",
    detail: "When the gardens and the café are open this season."
  },
  { title: "Getting here", detail: "Trains, buses and where to leave a bike." },
  {
    title: "Tickets",
    detail: "Day tickets, yearly passes and free days for neighbours."
  }
]

const gardens = [
  { title: "Glasshouse", detail: "Ferns, orchids and one very old cycad." },
  { title: "Rock garden", detail: "Alpine plants, at their best in May." },
  { title: "Orchard", detail: "Sixty kinds of apple, and the bees." },
  { title: "Pond", detail: "Water lilies, dragonflies and a quiet bench." }
]

const NavigationMenuDemoMessage = UiSchema.TaggedEnum({
  OpenedPanel: { panel: Schema.NullOr(Schema.String) },
  OpenedPage: { page: Schema.String }
})

export const NavigationMenuDemo = Html.component({
  name: "NavigationMenuDemo",
  model: Schema.Struct({
    panel: Schema.NullOr(Schema.String),
    page: Schema.String
  }),
  message: NavigationMenuDemoMessage
}).make({
  init: () => ({ panel: null, page: "Home" }),
  update: {
    OpenedPanel: ($, { panel }) => $.evolve({ panel: () => panel }),
    // Opening a page shuts the panel its link was in.
    OpenedPage: ($, { page }) =>
      $.evolve({ page: () => page, panel: () => null })
  },
  view: (h, model) => {
    // A real app links to the page; here `update` stands in for its router.
    const link = (page: string) =>
      h.a.attr("href", "#").on(
        "click",
        NavigationMenuDemoMessage.OpenedPage({ page }),
        { preventDefault: true }
      )

    const panel = (pages: typeof visit, className: string) =>
      NavigationMenuContent(h).children(
        h.ul.class(className).children(
          pages.map(({ detail, title }) =>
            h.li.key(title).children(
              NavigationMenuLink(
                h,
                link(title).children(
                  h.span.class("font-medium").children(title),
                  h.span.class("text-muted-foreground line-clamp-2").children(
                    detail
                  )
                ),
                { current: model.page === title }
              )
            )
          )
        )
      )

    return h.div.class("flex min-h-72 w-full flex-col items-center gap-4")
      .children(
        h.output.class("text-muted-foreground text-sm").children(
          `You are on: ${model.page}`
        ),
        NavigationMenu(h)
          .attr("aria-label", "Botanic garden")
          .pipe(
            NavigationMenuElement.value(
              model.panel,
              (panel) => NavigationMenuDemoMessage.OpenedPanel({ panel })
            )
          )
          .children(
            NavigationMenuList(h).children(
              NavigationMenuItem(h).attr("value", "visit").children(
                NavigationMenuTrigger(h, "Visit"),
                panel(visit, "grid w-80 max-w-full gap-1")
              ),
              NavigationMenuItem(h).attr("value", "gardens").children(
                NavigationMenuTrigger(h, "Gardens"),
                panel(
                  gardens,
                  "grid max-w-full gap-1 sm:w-[30rem] sm:grid-cols-2"
                )
              ),
              NavigationMenuItem(h).children(
                NavigationMenuLink(h, link("Shop").children("Shop"), {
                  topLevel: true,
                  current: model.page === "Shop"
                })
              )
            ),
            NavigationMenuViewport(h)
          )
      )
  }
})
