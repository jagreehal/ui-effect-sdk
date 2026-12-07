// Adapted from shadcn-effect (MIT, Copyright (c) 2026 Shadcn Labs); see LICENSE-THIRD-PARTY.md.
import { CommandLine } from "#site/components/CommandLine"
import { ComponentPreview } from "#site/components/ComponentPreview"
import {
  DocMarkdown,
  h2Class,
  tableOfContents
} from "#site/components/DocMarkdown"
import { DocsLayout } from "#site/components/DocsLayout"
import { demos, styledDemos } from "#site/demos/registry"
import { componentByName } from "#site/docs/content"
import { AppRoute, docHref } from "#site/routes"
import { Schema } from "effect"
import { Head } from "effect/ui"
import { Html, Markdown } from "effect/ui/html"
import { registryUrl } from "../../registry/meta.ts"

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
    const styled = styledDemos.has(doc.slug)

    return DocsLayout(h, {
      route: h.props.route,
      title: doc.title,
      description: doc.description,
      toc: [
        ...(styled
          ? [{ level: 2, text: "Styled with shadcn/ui", id: "styled" }]
          : []),
        { level: 2, text: "Usage", id: "usage" },
        ...tableOfContents(document)
      ],
      children: [
        hasDemo &&
        ComponentPreview(h, { key: doc.slug, props: { name: doc.slug } }),
        styled && h.section.children(
          h.h2.class(h2Class).attr("id", "styled").children(
            "Styled with shadcn/ui"
          ),
          h.p.class("leading-7").children(
            "The same component in shadcn/ui's look, from this site's shadcn registry. It lands in your project as a file you own, next to shadcn-effect's components. See ",
            h.a.class("font-medium underline underline-offset-4").attr(
              "href",
              docHref("registry")
            ).children("Registry"),
            "."
          ),
          CommandLine(h, {
            key: `${doc.slug}-add`,
            props: {
              args: `shadcn@latest add ${registryUrl(`${doc.slug}-demo`)}`,
              mode: "dlx"
            }
          }),
          ComponentPreview(h, {
            key: `${doc.slug}-styled`,
            props: { name: doc.slug, styled: true }
          })
        ),
        !styled && h.p.class("text-muted-foreground leading-7").children(
          "For a styled version in your app's look, ask your coding agent: ",
          h.code.children(
            `Compose a styled ${doc.title} with the ui-effect-sdk skill.`
          ),
          " See ",
          h.a.class("font-medium underline underline-offset-4").attr(
            "href",
            `${docHref("registry")}#compose-your-own-with-your-agent`
          ).children("Registry"),
          "."
        ),
        h.h2.class(h2Class).attr("id", "usage").children("Usage"),
        DocMarkdown(h, document, { component: true })
      ]
    })
  }
})
