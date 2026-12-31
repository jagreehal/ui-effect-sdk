// Register the elements once, at your app's entry point: import "@ui-sdk/web/tabs"
import { Icon } from "@/registry/new-york/lib/icon"
import { LayoutGridIcon } from "@/registry/new-york/lib/icons"
import { ChartLineIcon } from "@/registry/new-york/lib/more-icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/registry/new-york/ui/card"
import {
  Tabs,
  TabsContent,
  TabsElement,
  TabsList,
  TabsTrigger
} from "@/registry/new-york/ui/tabs"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const views = [
  {
    value: "overview",
    title: "Overview",
    description: "Where the harbour project stands this week.",
    body: "Eight tasks are open, and two are waiting for a review."
  },
  {
    value: "traffic",
    title: "Traffic",
    description: "Visits to the public page.",
    body: "1,204 visits since Monday, most of them from the newsletter."
  },
  {
    value: "people",
    title: "People",
    description: "Who can see and edit the project.",
    body: "Five editors, eleven viewers and one open invitation."
  },
  {
    value: "billing",
    title: "Billing",
    description: "The plan and the card it is paid with.",
    body: "The Team plan renews on the first of the month."
  }
]

const TabsDemoMessage = UiSchema.TaggedEnum({
  ChoseTab: { tab: Schema.NullOr(Schema.String) },
  ChoseRange: { range: Schema.NullOr(Schema.String) },
  ToggledOwner: {}
})

export const TabsDemo = Html.component({
  name: "TabsDemo",
  model: Schema.Struct({
    tab: Schema.String,
    range: Schema.String,
    owner: Schema.Boolean
  }),
  message: TabsDemoMessage
}).make({
  init: () => ({ tab: "overview", range: "week", owner: false }),
  update: {
    // Refused: only the owner opens Billing.
    ChoseTab: ($, { tab }) =>
      tab === null || (tab === "billing" && !$.model.owner)
        ? $.model
        : $.evolve({ tab: () => tab }),
    ChoseRange: ($, { range }) =>
      range === null ? $.model : $.evolve({ range: () => range }),
    // Someone who stops being the owner can't stay on Billing.
    ToggledOwner: ($) =>
      $.evolve({
        owner: (owner) => !owner,
        tab: (tab) => (tab === "billing" ? "overview" : tab)
      })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-sm flex-col gap-8").children(
      h.div.class("flex flex-col gap-3").children(
        Tabs(h)
          .pipe(
            TabsElement.value(
              model.tab,
              (tab) => TabsDemoMessage.ChoseTab({ tab })
            )
          )
          .children(
            TabsList(h).attr("aria-label", "Project").children(
              views.map((view) =>
                TabsTrigger(
                  h,
                  {
                    value: view.value,
                    disabled: view.value === "billing" && !model.owner
                  },
                  view.title
                ).key(view.value)
              )
            ),
            views.map((view) =>
              TabsContent(h, { value: view.value }).key(view.value).children(
                Card(h).children(
                  CardHeader(h).children(
                    CardTitle(h).children(view.title),
                    CardDescription(h).children(view.description)
                  ),
                  CardContent(h, { class: "text-muted-foreground" }).children(
                    view.body
                  )
                )
              )
            )
          ),
        h.div.class("flex items-center justify-between gap-2").children(
          h.output.class("text-muted-foreground text-sm").children(
            model.owner
              ? "You own this project, so Billing is open."
              : "Only the owner can open Billing."
          ),
          Button(h, { variant: "outline", size: "sm", class: "min-w-34" })
            .on("click", TabsDemoMessage.ToggledOwner())
            .children(model.owner ? "Give it away" : "Become the owner")
        )
      ),
      Tabs(h)
        .attr("orientation", "vertical")
        .pipe(
          TabsElement.value(
            model.range,
            (range) => TabsDemoMessage.ChoseRange({ range })
          )
        )
        .children(
          TabsList(h, { variant: "line" }).attr("aria-label", "Range").children(
            TabsTrigger(h, { value: "week" }, Icon(h, ChartLineIcon), "Week"),
            TabsTrigger(h, { value: "month" }, Icon(h, LayoutGridIcon), "Month")
          ),
          TabsContent(h, { value: "week", class: "ps-3 pt-1" }).children(
            "1,204 visits this week, 9% more than the last."
          ),
          TabsContent(h, { value: "month", class: "ps-3 pt-1" }).children(
            "4,870 visits this month, with a peak on the 12th."
          )
        )
    )
})
