import { Icon } from "#site/lib/icon"
import {
  ArrowRightIcon,
  BookOpenIcon,
  ChevronDownIcon,
  LifeBuoyIcon,
  MessageCircleIcon
} from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkIcon,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport
} from "ui-effect-sdk/navigation-menu"

// The @ui-sdk/web entries this demo uses. The site imports them once
// hydration has started.
export const entries = ["navigation-menu"]

const features = [
  {
    title: "Invoices",
    description: "Send branded invoices and track who has paid."
  },
  {
    title: "Expenses",
    description: "Snap receipts and match them to card payments."
  },
  { title: "Payroll", description: "Pay your team on time in 30 countries." }
]

const resources = [
  { title: "Guides", icon: BookOpenIcon },
  { title: "Help center", icon: LifeBuoyIcon },
  { title: "Community", icon: MessageCircleIcon }
]

const Panel = Schema.NullOr(Schema.String)

const Message = UiSchema.TaggedEnum({
  OpenedPanel: { panel: Panel, source: Schema.String }
})

export const Demo = Html.component({
  name: "NavigationMenuDemo",
  model: Schema.Struct({ panel: Panel, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ panel: null, source: "none yet" }),
  update: {
    OpenedPanel: ($, { panel, source }) =>
      $.evolve({ panel: () => panel, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.output.attr("data-slot", "output").children(
        `Model: ${
          model.panel ?? "no panel"
        } open, last change from ${model.source}`
      ),
      NavigationMenu(h)
        .attr("aria-label", "Main")
        .pipe(
          NavigationMenu.value(
            model.panel,
            (panel, { source }) => Message.OpenedPanel({ panel, source })
          )
        )
        .children(
          NavigationMenuList(h)(
            NavigationMenuItem(h).attr("value", "product").children(
              NavigationMenuTrigger(h)(
                h.button.attr("type", "button").children(
                  "Product",
                  Icon(h, ChevronDownIcon)
                )
              ),
              NavigationMenuContent(h)(
                h.ul.attr("data-slot", "grid").children(
                  h.li(
                    NavigationMenuLink(h)(
                      h.a.attr("href", "#").attr("data-variant", "featured")
                        .children(
                          h.span("Ledger"),
                          h.span.attr("data-slot", "hint").children(
                            "Accounting for small teams, from first invoice to year end."
                          )
                        )
                    )
                  ),
                  ...features.map((feature) =>
                    h.li(
                      NavigationMenuLink(h)(
                        h.a.attr("href", "#").children(
                          h.span(feature.title),
                          h.span.attr("data-slot", "hint").children(
                            feature.description
                          )
                        )
                      )
                    )
                  )
                )
              )
            ),
            NavigationMenuItem(h).attr("value", "resources").children(
              NavigationMenuTrigger(h)(
                h.button.attr("type", "button").children(
                  "Resources",
                  Icon(h, ChevronDownIcon)
                )
              ),
              NavigationMenuContent(h)(
                h.ul(
                  ...resources.map((resource) =>
                    h.li(
                      NavigationMenuLink(h)(
                        h.a.attr("href", "#").children(
                          NavigationMenuLinkIcon(h)(Icon(h, resource.icon)),
                          resource.title
                        )
                      )
                    )
                  ),
                  h.li(
                    NavigationMenuLink(h)(
                      h.a.attr("href", "#").children(
                        NavigationMenuLinkIcon(h).attr("mirror", "").children(
                          Icon(h, ArrowRightIcon)
                        ),
                        "All resources"
                      )
                    )
                  )
                )
              )
            ),
            NavigationMenuItem(h)(
              NavigationMenuLink(h)(h.a.attr("href", "#").children("Pricing"))
            )
          ),
          NavigationMenuViewport(h).attr("side-offset", "8")
        )
    )
})
