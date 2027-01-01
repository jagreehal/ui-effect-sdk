// Register the elements once, at your app's entry point: import "@ui-sdk/web/menu"
import { SlashIcon } from "@/registry/new-york/lib/icons"
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@/registry/new-york/ui/breadcrumb"
import { Button } from "@/registry/new-york/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/registry/new-york/ui/dropdown-menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const levels = ["Home", "Field guides", "Coast", "Birds", "Waders"]

const BreadcrumbDemoMessage = UiSchema.TaggedEnum({
  OpenedLevel: { level: Schema.String },
  ClickedDeeper: {}
})

export const BreadcrumbDemo = Html.component({
  name: "BreadcrumbDemo",
  // How many levels deep the page is, Home being the first.
  model: Schema.Struct({ depth: Schema.Number }),
  message: BreadcrumbDemoMessage
}).make({
  init: () => ({ depth: levels.length }),
  update: {
    OpenedLevel: ($, { level }) =>
      $.evolve({ depth: () => levels.indexOf(level) + 1 }),
    ClickedDeeper: ($) =>
      $.evolve({ depth: (depth) => Math.min(depth + 1, levels.length) })
  },
  view: (h, model) => {
    const trail = levels.slice(0, model.depth)
    const page = trail.at(-1) ?? "Home"
    const above = trail.slice(0, -1)
    // Home and the level above stay in the trail; the rest go in the menu.
    const hidden = above.length > 2 ? above.slice(1, -1) : []

    const crumb = (level: string) => [
      BreadcrumbItem(h).key(level).children(
        BreadcrumbLink(h)
          .attr("href", "#")
          // A real app links to the page; here `update` stands in for its router.
          .on("click", BreadcrumbDemoMessage.OpenedLevel({ level }), {
            preventDefault: true
          })
          .children(level)
      ),
      BreadcrumbSeparator(h).key(`${level}-mark`)
    ]

    return h.div.class("flex w-full flex-col items-center gap-6").children(
      Breadcrumb(h).children(
        BreadcrumbList(h).children(
          above.slice(0, 1).flatMap((level) => crumb(level)),
          hidden.length > 0 &&
            BreadcrumbItem(h).key("hidden").children(
              DropdownMenu(h)
                .on(
                  "action",
                  ({ value }) =>
                    BreadcrumbDemoMessage.OpenedLevel({ level: value })
                )
                .children(
                  DropdownMenuTrigger(h)(
                    Button(h, { variant: "ghost", size: "icon-xs" })
                      .attr("aria-label", "Show the levels between")
                      .children(BreadcrumbEllipsis(h))
                  ),
                  DropdownMenuContent(h).children(
                    hidden.map((level) =>
                      DropdownMenuItem(h).key(level).attr("value", level)
                        .children(level)
                    )
                  )
                )
            ),
          hidden.length > 0 && BreadcrumbSeparator(h).key("hidden-mark"),
          above.slice(1).filter((level) => !hidden.includes(level))
            .flatMap((level) => crumb(level)),
          BreadcrumbItem(h).key("page").children(
            BreadcrumbPage(h).children(page)
          )
        )
      ),
      h.div.class("flex items-center gap-3").children(
        h.output.class("text-muted-foreground text-sm").children(
          `Reading ${page}, level ${model.depth} of ${levels.length}.`
        ),
        Button(h, { variant: "outline", size: "sm" })
          .attr(
            "aria-disabled",
            model.depth === levels.length ? "true" : undefined
          )
          .on("click", BreadcrumbDemoMessage.ClickedDeeper())
          .children("Go deeper")
      ),
      Breadcrumb(h).attr("aria-label", "With slashes").children(
        BreadcrumbList(h).children(
          BreadcrumbItem(h).children("Settings"),
          BreadcrumbSeparator(h, { icon: SlashIcon }),
          BreadcrumbItem(h).children(
            BreadcrumbPage(h).children("Notifications")
          )
        )
      )
    )
  }
})
