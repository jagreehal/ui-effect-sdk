// Adapted from shadcn-effect (MIT, Copyright (c) 2026 Shadcn Labs); see LICENSE-THIRD-PARTY.md.
import { CodeBlock } from "#site/components/Code"
import { CodeLanguage } from "#site/queries/HighlightCode"
import { componentHref, componentsHref, docHref } from "#site/routes"
import { Option, Schema } from "effect"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Markdown } from "effect/ui/html"

type Inline = Markdown.Heading["content"][number]

const textOf = (inline: Inline): string => {
  if (inline._tag === "Text" || inline._tag === "InlineCode") {
    return inline.value
  }

  return "content" in inline ? inlineText(inline.content) : ""
}

const inlineText = (inlines: ReadonlyArray<Inline>): string =>
  inlines.map((inline) => textOf(inline)).join("")

export const slugify = (text: string): string =>
  text.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replaceAll(/(^-|-$)/g, "")

/** The `##` and `###` headings of a document, for the page's table of contents. */
export interface TocEntry {
  readonly level: number
  readonly text: string
  readonly id: string
}

export const tableOfContents = (
  document: Markdown.Document
): ReadonlyArray<TocEntry> =>
  document.blocks.flatMap((block) =>
    block._tag === "Heading" && (block.level === 2 || block.level === 3)
      ? [{
        level: block.level,
        text: inlineText(block.content),
        id: slugify(inlineText(block.content))
      }]
      : []
  )

/** Docs `##`, as shadcn-remix's prose. */
export const h2Class =
  "mt-10 scroll-mt-28 text-xl font-medium tracking-tight first:mt-0 lg:mt-12 [&+p]:!mt-4 [&+h3]:!mt-6 [&+[data-slot=steps]]:!mt-0"

const h3Class =
  "mt-12 scroll-mt-28 text-lg font-medium tracking-tight [&+p]:!mt-4"

const isLanguage = Schema.is(CodeLanguage)

/**
 * The docs link to each other as files, for GitHub. On the site a guide
 * is /docs/<slug> and a component /docs/components/<entry>. Links into the
 * repo's source have no page here, so they render as text.
 */
const pageHref = (folder: string | undefined, name: string): string => {
  if (folder === "components") {
    return name === "README" ? componentsHref : componentHref(name)
  }

  return docHref(name === "README" ? "introduction" : name)
}

export const siteHref = (url: string): string | undefined => {
  if (/^[a-z]+:/.test(url) || url.startsWith("#")) {
    return url
  }

  const at = url.indexOf("#")
  const path = at === -1 ? url : url.slice(0, at)
  const suffix = at === -1 ? "" : url.slice(at)

  const page = /^(?:\.\.\/|\.\/)?(?:(components)\/)?([a-z-]+|README)\.md$/.exec(
    path
  )

  if (page === null) {
    return path === "" ? suffix : undefined
  }

  const [, folder, name] = page

  return `${pageHref(folder, name)}${suffix}`
}

/** On a component page the links are relative to docs/components/. */
const componentLink = (url: string): string =>
  /^(?:\.\/)?[a-z-]+\.md/.test(url) && !url.startsWith("../")
    ? `components/${url.replace(/^\.\//, "")}`
    : url.replace(/^\.\.\//, "")

export interface DocMarkdownOptions {
  /** A component page: its links are relative to docs/components/. */
  readonly component?: boolean
}

/** A docs page's Markdown, in the site's typography, with its islands. */
export const DocMarkdown = <Msg>(
  h: Html.H<Msg>,
  document: Markdown.Document,
  options: DocMarkdownOptions = {}
): View.Content<Msg> =>
  // The layout shows the page's title, so the document's # heading goes.
  Markdown.view(h, {
    blocks: document.blocks.filter((block) =>
      !(block._tag === "Heading" && block.level === 1)
    )
  }, {
    views: {
      Heading: (h, heading, content) => {
        const id = slugify(inlineText(heading.content))

        switch (heading.level) {
          case 1:
            return h.h1.class(
              "scroll-mt-20 text-4xl font-semibold tracking-tight"
            ).children(content)
          case 2:
            return h.h2.class(h2Class).attr("id", id).children(content)
          case 3:
            return h.h3.class(h3Class).attr("id", id).children(content)
          default:
            return h.h4.class(
              "mt-8 scroll-mt-28 text-base font-medium tracking-tight"
            ).attr("id", id).children(content)
        }
      },
      Paragraph: (h, _paragraph, content) =>
        h.p.class("leading-relaxed [&:not(:first-child)]:mt-6").children(
          content
        ),
      Link: (h, link, content) => {
        const href = siteHref(
          options.component === true ? componentLink(link.url) : link.url
        )

        return href === undefined
          ? h.span.children(content)
          : h.a.class("font-medium underline underline-offset-4").attr(
            "href",
            href
          ).children(content)
      },
      InlineCode: (h, code) =>
        h.code.class(
          "bg-muted relative rounded-md px-[0.3rem] py-[0.2rem] font-mono text-[0.8rem] break-words outline-none"
        ).children(
          code.value
        ),
      List: (h, list, items) =>
        list.isOrdered
          ? h.ol.class("my-6 ml-6 list-decimal [&>li]:mt-2").children(items)
          : h.ul.class("my-6 ml-6 list-disc [&>li]:mt-2").children(items),
      Blockquote: (h, _quote, blocks) =>
        h.blockquote.class("mt-6 border-l-2 pl-6 italic").children(blocks),
      CodeBlock: (h, block, occurrence) => {
        const fence = Option.getOrElse(block.language, () => "text")
        const language = fence === "sh" ? "bash" : fence

        return h.div.class("mt-4").children(
          CodeBlock(h, {
            key: `code-${occurrence}`,
            props: {
              code: block.value,
              lang: isLanguage(language) ? language : "text"
            }
          })
        )
      },
      // oxlint-disable-next-line max-params -- Markdown.view's callback
      Table: (h, _table, header, rows) =>
        h.div.class(
          "my-6 w-full overflow-y-auto rounded-xl border [scrollbar-width:none]"
        ).children(
          h.table.class(
            "relative w-full overflow-hidden text-sm [&_td:first-child]:whitespace-nowrap [&_td:nth-child(2)]:whitespace-nowrap"
          ).children(h.thead.children(header), h.tbody.children(rows))
        ),
      TableRow: (h, _row, cells) =>
        h.tr.class("m-0 border-b [tbody>&:last-child]:border-b-0").children(
          cells
        ),
      // oxlint-disable-next-line max-params -- Markdown.view's callback
      TableCell: (h, _cell, content, _alignment, isHeader) =>
        isHeader
          ? h.th.class("px-4 py-2 text-left font-bold").children(content)
          : h.td.class("px-4 py-2 text-left").children(content)
    }
  })
