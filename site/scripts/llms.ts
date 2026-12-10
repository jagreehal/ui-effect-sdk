// Builds /llms.txt and /llms-full.txt from the repo's docs/ folder, for
// coding agents: plain Markdown, without the frontmatter and HTML comments.
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

const docs = join(import.meta.dirname, "..", "..", "docs")

const guideOrder = [
  "README",
  "getting-started",
  "controlling-state",
  "agents",
  "styling",
  "server-rendering"
]

interface Page {
  readonly path: string
  readonly title: string
  readonly description: string
  readonly body: string
}

const read = (file: string, path: string): Page => {
  const source = readFileSync(file, "utf8")

  const field = (name: string) =>
    new RegExp(`^${name}: "?(.*?)"?$`, "m").exec(source)?.[1] ?? ""

  return {
    path,
    title: field("title"),
    description: field("description"),
    body: source.replace(/^---\n[\s\S]*?\n---\n+/, "").replaceAll(
      /<!--[\s\S]*?-->\n*/g,
      ""
    ).trim()
  }
}

const pages = (base: string): ReadonlyArray<Page> => [
  ...guideOrder.map((name) =>
    read(
      join(docs, `${name}.md`),
      name === "README" ? `${base}docs/introduction` : `${base}docs/${name}`
    )
  ),
  read(join(docs, "components", "README.md"), `${base}docs/components`),
  ...readdirSync(join(docs, "components"))
    .filter((file) => file.endsWith(".md") && file !== "README.md")
    .toSorted()
    .map((file) =>
      read(
        join(docs, "components", file),
        `${base}docs/components/${file.slice(0, -3)}`
      )
    )
]

const intro = [
  "# ui-effect-sdk",
  "",
  "> The glue between Effect UI and ui-sdk: ui-sdk's accessible web components as Effect UI bindings, with the Effect Model as the only source of truth. It's for coding agents to build on: styled components, design systems and widgets ui-sdk doesn't ship; don't re-implement keyboard, focus, ARIA or popups, ui-sdk owns them.",
  ""
]

/** `base` is the site's base path, like Vite's `base`, ending in a slash. */
export const llmsTxt = (base: string): string =>
  [
    ...intro,
    `Every page below is also in ${base}llms-full.txt, as one file.`,
    "",
    "## Docs",
    "",
    ...pages(base).map((page) =>
      `- [${page.title}](${page.path}): ${page.description}`
    ),
    ""
  ].join("\n")

export const llmsFullTxt = (base: string): string =>
  [
    ...intro,
    ...pages(base).map((page) => `<!-- ${page.path} -->\n\n${page.body}\n`)
  ].join("\n")
