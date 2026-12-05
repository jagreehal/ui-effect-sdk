import tailwindcss from "@tailwindcss/vite"
import { plugin as htmlServer } from "effect/ui/html/HtmlServerVite"
import { markdown } from "effect/ui/html/MarkdownVite"
import type { Plugin } from "vite"
import { defineConfig } from "vite"
import { llmsFullTxt, llmsTxt } from "./scripts/llms.ts"
import { DocFrontmatter } from "./src/docs/frontmatter.ts"

// The repo's docs/*.md read well on GitHub, where an HTML comment and a <br>
// in a table cell are fine. Effect UI's Markdown takes no raw HTML, so they
// go before it parses.
const githubMarkdown: Plugin = {
  name: "site:github-markdown",
  enforce: "pre",
  transform: (source, id) =>
    id.endsWith(".md")
      ? source.replaceAll(/<!--[\s\S]*?-->\n*/g, "").replaceAll("<br>", ", ")
      : undefined
}

const texts = new Map([["/llms.txt", llmsTxt], ["/llms-full.txt", llmsFullTxt]])

// /llms.txt and /llms-full.txt: served in dev, written beside the pages in a build.
const llms: Plugin = {
  name: "site:llms",
  configureServer: (server) => {
    server.middlewares.use((request, response, next) => {
      const build = texts.get(request.url ?? "")

      if (build === undefined) {
        next()

        return
      }

      response.setHeader("Content-Type", "text/plain; charset=utf-8")
      response.end(build())
    })
  },
  generateBundle() {
    if (this.environment.name !== "client") {
      return
    }

    this.emitFile({ type: "asset", fileName: "llms.txt", source: llmsTxt() })
    this.emitFile({
      type: "asset",
      fileName: "llms-full.txt",
      source: llmsFullTxt()
    })
  }
}

export default defineConfig({
  plugins: [
    tailwindcss(),
    githubMarkdown,
    llms,
    markdown({ frontmatter: DocFrontmatter }),
    htmlServer({ entry: "/src/entry.server.ts" })
  ],
  // ui-effect-sdk is linked from the workspace, so Vite bundles it on the
  // server, and effect with it, so both share one copy.
  ssr: { noExternal: ["effect", "ui-effect-sdk"] },
  // Effect and Effect UI ship in the main chunk; the demos' elements load per page.
  build: { chunkSizeWarningLimit: 1200 },
  preview: { port: 4173 }
})
