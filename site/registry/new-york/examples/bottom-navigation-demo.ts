// Register the elements once, at your app's entry point: import "@ui-sdk/web/tabs"
import {
  BellIcon,
  HouseIcon,
  SearchIcon,
  UserIcon
} from "@/registry/new-york/lib/icons"
import {
  BottomNavigation,
  BottomNavigationItem,
  BottomNavigationList,
  BottomNavigationPanel,
  Tabs
} from "@/registry/new-york/ui/bottom-navigation"
import { Button } from "@/registry/new-york/ui/button"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const sections = [
  {
    value: "home",
    label: "Home",
    icon: HouseIcon,
    text: "The 7:00 ferry is on time."
  },
  {
    value: "search",
    label: "Search",
    icon: SearchIcon,
    text: "Find a pier, a boat or a crew."
  },
  {
    value: "alerts",
    label: "Alerts",
    icon: BellIcon,
    text: "Strong wind on Thursday, from the west."
  },
  {
    value: "profile",
    label: "Profile",
    icon: UserIcon,
    text: "Four trips this month."
  }
]

const BottomNavigationDemoMessage = UiSchema.TaggedEnum({
  ChoseSection: { section: Schema.NullOr(Schema.String) },
  ClickedSignIn: {}
})

export const BottomNavigationDemo = Html.component({
  name: "BottomNavigationDemo",
  model: Schema.Struct({
    section: Schema.NullOr(Schema.String),
    unread: Schema.Number,
    signedIn: Schema.Boolean
  }),
  message: BottomNavigationDemoMessage
}).make({
  init: () => ({ section: "home", unread: 3, signedIn: false }),
  update: {
    // Opening the alerts reads them.
    ChoseSection: ($, { section }) =>
      $.evolve({
        section: () => section,
        unread: (unread) => section === "alerts" ? 0 : unread
      }),
    ClickedSignIn: ($) => $.evolve({ signedIn: () => true })
  },
  view: (h, model) =>
    BottomNavigation(h, {
      class: "h-96 w-full max-w-72 overflow-hidden rounded-2xl border"
    }).pipe(
      Tabs.value(
        model.section,
        (section) => BottomNavigationDemoMessage.ChoseSection({ section })
      )
    ).children(
      sections.map(({ label, text, value }) =>
        BottomNavigationPanel(h, { class: "bg-muted/50" })
          .key(`panel-${value}`)
          .attr("value", value)
          .children(
            h.div.class(
              "flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm"
            ).children(
              h.p.class("font-medium").children(label),
              h.p.class("text-muted-foreground").children(text),
              value === "home" && !model.signedIn &&
                Button(h, { variant: "outline", size: "sm" })
                  .on("click", BottomNavigationDemoMessage.ClickedSignIn())
                  .children("Sign in to open Profile")
            )
          )
      ),
      BottomNavigationList(h).children(
        sections.map(({ icon, label, value }) =>
          BottomNavigationItem(h, {
            value,
            label,
            icon,
            badge: value === "alerts" ? model.unread : undefined,
            disabled: value === "profile" && !model.signedIn
          })
        )
      )
    )
})
