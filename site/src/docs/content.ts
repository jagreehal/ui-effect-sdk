import type { DocFrontmatter } from "#site/docs/frontmatter"
import type { Markdown } from "effect/ui/html"

interface MarkdownModule {
  readonly default: Markdown.DocumentEncoded
  readonly frontmatter: typeof DocFrontmatter.Type
}

export interface Doc {
  readonly slug: string
  readonly document: Markdown.DocumentEncoded
  readonly title: string
  readonly description: string
}

const toDocs = (modules: Record<string, MarkdownModule>): ReadonlyArray<Doc> =>
  Object.entries(modules).map(([path, module]) => {
    const name = path.slice(path.lastIndexOf("/") + 1, -".md".length)

    return {
      slug: name === "README" ? "introduction" : name,
      document: module.default,
      title: module.frontmatter.title,
      description: module.frontmatter.description
    }
  })

const order = [
  "introduction",
  "getting-started",
  "controlling-state",
  "agents",
  "styling",
  "registry",
  "server-rendering"
]

/** The guides in the repo's docs/*.md, in reading order. */
export const guides = toDocs(
  import.meta.glob<MarkdownModule>("../../../docs/*.md", { eager: true })
).toSorted((a, b) =>
  (order.indexOf(a.slug) + 1 || 99) - (order.indexOf(b.slug) + 1 || 99)
)

/** Every component page, generated into docs/components/<entry>.md, by title. */
export const components = toDocs(
  import.meta.glob<MarkdownModule>("../../../docs/components/*.md", {
    eager: true
  })
).filter((doc) => doc.slug !== "introduction").toSorted((a, b) =>
  a.title.localeCompare(b.title)
)

export const componentByName = new Map(components.map((doc) => [doc.slug, doc]))
