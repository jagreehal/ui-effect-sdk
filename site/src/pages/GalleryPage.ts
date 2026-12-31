import { CodeBlock } from "#site/components/Code"
import { CommandLine } from "#site/components/CommandLine"
import { ComponentPreview } from "#site/components/ComponentPreview"
import { h2Class } from "#site/components/DocMarkdown"
import { DocsLayout } from "#site/components/DocsLayout"
import { gallery, items } from "#site/demos/registry"
import { AppRoute, galleryItemHref } from "#site/routes"
import { Schema } from "effect"
import { Head } from "effect/ui"
import { Html } from "effect/ui/html"
import { registryUrl } from "../../registry/meta.ts"

const sectionId = (category: string) =>
  category.toLowerCase().replaceAll(/[^a-z]+/g, "-")

/** Every styled component in the registry, by category. */
export const GalleryPage = Html.component({
  name: "GalleryPage",
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: () => [Head.title("Gallery")],
  view: (h) =>
    DocsLayout(h, {
      route: h.props.route,
      title: "Gallery",
      description: `${
        gallery.reduce((sum, [, list]) => sum + list.length, 0)
      } styled Effect UI components in shadcn/ui's look. Each one lands in your project as a file you own, and your Model holds its state.`,
      toc: gallery.map(([category]) => ({
        level: 2,
        text: category,
        id: sectionId(category)
      })),
      children: gallery.map(([category, list]) =>
        h.section.key(category).class("mb-10").children(
          h.h2.class(h2Class).attr("id", sectionId(category)).children(
            category
          ),
          h.div.class("mt-4 grid gap-3 sm:grid-cols-2").children(
            list.map((item) =>
              h.a
                .key(item.name)
                .class(
                  "hover:bg-accent/50 focus-visible:ring-ring/50 flex flex-col gap-1 rounded-lg border p-4 transition-colors outline-none focus-visible:ring-[3px]"
                )
                .attr("href", galleryItemHref(item.name))
                .children(
                  h.span.class("text-[0.95rem] font-medium").children(
                    item.title
                  ),
                  h.span.class("text-muted-foreground line-clamp-2 text-sm")
                    .children(item.description)
                )
            )
          )
        )
      )
    })
})

/** One styled component: its live example, its code and how to add it. */
export const GalleryItemPage = Html.component({
  name: "GalleryItemPage",
  props: Schema.Struct({ route: AppRoute, name: Schema.String }),
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: ({ props }) => [
    Head.title(items.get(props.name)?.title ?? "Not found")
  ],
  view: (h) => {
    const item = items.get(h.props.name)

    if (item === undefined) {
      return h.p("This component doesn't exist.")
    }

    const { entries } = item

    return DocsLayout(h, {
      route: h.props.route,
      title: item.title,
      description: item.description,
      toc: [{ level: 2, text: "Installation", id: "installation" }],
      children: [
        ComponentPreview(h, {
          key: item.name,
          props: { name: item.name, styled: true }
        }),
        h.h2.class(h2Class).attr("id", "installation").children("Installation"),
        CommandLine(h, {
          key: `${item.name}-add`,
          props: {
            args: `shadcn@latest add ${registryUrl(`${item.name}-demo`)}`,
            mode: "dlx"
          }
        }),
        entries.length > 0 &&
        h.p.class("mt-6 leading-7").children(
          "It uses ui-sdk's elements. Register them once, at your app's entry point:"
        ),
        entries.length > 0 &&
        CodeBlock(h, {
          key: `${item.name}-entries`,
          props: {
            code: entries.map((entry) => `import "@ui-sdk/web/${entry}"`)
              .join("\n")
          }
        })
      ]
    })
  }
})
