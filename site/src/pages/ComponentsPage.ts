import { DocsLayout } from "#site/components/DocsLayout"
import { components } from "#site/docs/content"
import { AppRoute, componentHref } from "#site/routes"
import { Schema } from "effect"
import { Head } from "effect/ui"
import { Html } from "effect/ui/html"

/** Every component, as a grid of cards. */
export const ComponentsPage = Html.component({
  name: "ComponentsPage",
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: () => [Head.title("Components")],
  view: (h) =>
    DocsLayout(h, {
      route: h.props.route,
      title: "Components",
      description:
        `All ${components.length} ui-sdk entries as Effect UI bindings, generated from ui-sdk's custom-elements.json. Each page has a live demo with its Model and update.`,
      toc: [],
      children: [
        h.div.class("grid gap-3 sm:grid-cols-2").children(
          components.map((doc) =>
            h.a
              .key(doc.slug)
              .class(
                "group hover:bg-accent/50 flex flex-col gap-1 rounded-lg border p-4 transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none"
              )
              .attr("href", componentHref(doc.slug))
              .children(
                h.span.class("text-[0.95rem] font-medium").children(doc.title),
                h.span.class("text-muted-foreground line-clamp-2 text-sm")
                  .children(doc.description)
              )
          )
        )
      ]
    })
})
