// Adapted from shadcn-effect (MIT, Copyright (c) 2026 Shadcn Labs); see LICENSE-THIRD-PARTY.md.
import { ComponentPreview } from "#site/components/ComponentPreview"
import {
  DocMarkdown,
  h2Class,
  tableOfContents
} from "#site/components/DocMarkdown"
import { DocsLayout } from "#site/components/DocsLayout"
import { demos } from "#site/demos/registry"
import { componentByName } from "#site/docs/content"
import { AppRoute } from "#site/routes"
import { Schema } from "effect"
import { Head } from "effect/ui"
import { Html, Markdown } from "effect/ui/html"

type Block = Markdown.Document["blocks"][number]

/** The paragraph that repeats the page's description, which the layout already shows. */
const repeats = (block: Block, description: string) =>
  block._tag === "Paragraph" &&
  block.content.length === 1 &&
  block.content[0]?._tag === "Text" &&
  block.content[0].value === description

/**
 * A component's page: its live demo with the demo's code, then the reference
 * scripts/generate.ts writes to docs/components/<entry>.md.
 */
export const ComponentPage = Html.component({
  name: "ComponentPage",
  props: Schema.Struct({ route: AppRoute, name: Schema.String }),
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: (
    { props }
  ) => [Head.title(componentByName.get(props.name)?.title ?? "Not found")],
  view: (h) => {
    const doc = componentByName.get(h.props.name)

    if (doc === undefined) {
      return h.p("This component doesn't exist.")
    }

    const decoded = Markdown.decodeDocument(doc.document)

    const document = {
      blocks: decoded.blocks.filter((block) => !repeats(block, doc.description))
    }

    const hasDemo = demos.has(doc.slug)

    return DocsLayout(h, {
      route: h.props.route,
      title: doc.title,
      description: doc.description,
      toc: [
        { level: 2, text: "Usage", id: "usage" },
        ...tableOfContents(document)
      ],
      children: [
        hasDemo &&
        ComponentPreview(h, { key: doc.slug, props: { name: doc.slug } }),
        h.h2.class(h2Class).attr("id", "usage").children("Usage"),
        DocMarkdown(h, document, { component: true })
      ]
    })
  }
})
