// Adapted from shadcn-effect (MIT, Copyright (c) 2026 Shadcn Labs); see LICENSE-THIRD-PARTY.md.
import { CopyPromptButton } from "#site/components/CopyPrompt"
import { DocMarkdown, tableOfContents } from "#site/components/DocMarkdown"
import { DocsLayout } from "#site/components/DocsLayout"
import { guides } from "#site/docs/content"
import { AppRoute } from "#site/routes"
import { Schema } from "effect"
import { Head } from "effect/ui"
import { Html, Markdown } from "effect/ui/html"

/** A guide from the repo's docs/<slug>.md. */
export const DocPage = Html.component({
  name: "DocPage",
  props: Schema.Struct({ route: AppRoute, slug: Schema.String }),
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: (
    { props }
  ) => [
    Head.title(
      guides.find((doc) => doc.slug === props.slug)?.title ?? "Not found"
    )
  ],
  view: (h) => {
    const guide = guides.find((doc) => doc.slug === h.props.slug)

    if (guide === undefined) {
      return h.p("This page doesn't exist.")
    }

    const document = Markdown.decodeDocument(guide.document)

    return DocsLayout(h, {
      route: h.props.route,
      title: guide.title,
      description: guide.description,
      actions: guide.slug === "getting-started" || guide.slug === "introduction"
        ? CopyPromptButton(h, { props: { size: "sm" } })
        : undefined,
      toc: tableOfContents(document),
      children: [DocMarkdown(h, document)]
    })
  }
})
