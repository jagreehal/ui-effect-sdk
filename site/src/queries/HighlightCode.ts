// Adapted from shadcn-effect (MIT, Copyright (c) 2026 Shadcn Labs); see LICENSE-THIRD-PARTY.md.
import { Effect, Schema } from "effect"
import { Query } from "effect/ui"
import type { HighlighterCore } from "shiki/core"

/** One token: its text and its colour as `light-dark(...)`, or none for the default. */
export const CodeToken = Schema.Tuple([Schema.String, Schema.String])

export const HighlightedCode = Schema.Struct({
  code: Schema.String,
  lines: Schema.Array(Schema.Array(CodeToken))
})

export type HighlightedCode = typeof HighlightedCode.Type

export const CodeLanguage = Schema.Literals([
  "ts",
  "bash",
  "json",
  "css",
  "html",
  "text"
])

export type CodeLanguage = typeof CodeLanguage.Type

// Shiki loads lazily, with only the languages the docs use: every page is
// prerendered, so the browser gets the tokens from the server's state and
// only loads Shiki if it ever has to highlight on its own.
let highlighter: Promise<HighlighterCore> | undefined

const getHighlighter = () => (highlighter ??= Promise.all([
  import("shiki/core"),
  import("shiki/engine/javascript")
]).then(
  ([{ createHighlighterCore }, { createJavaScriptRegexEngine }]) =>
    createHighlighterCore({
      themes: [
        import("@shikijs/themes/github-light-default"),
        import("@shikijs/themes/github-dark-default")
      ],
      langs: [
        import("@shikijs/langs/typescript"),
        import("@shikijs/langs/bash"),
        import("@shikijs/langs/json"),
        import("@shikijs/langs/css"),
        import("@shikijs/langs/html")
      ],
      engine: createJavaScriptRegexEngine()
    })
))

const highlight = async (
  code: string,
  lang: CodeLanguage
): Promise<HighlightedCode> => {
  const trimmed = code.replace(/\n+$/, "")

  if (lang === "text") {
    return {
      code: trimmed,
      lines: trimmed.split("\n").map((line) => [[line, ""]])
    }
  }

  const shiki = await getHighlighter()

  const { tokens } = shiki.codeToTokens(trimmed, {
    lang,
    themes: { light: "github-light-default", dark: "github-dark-default" },
    defaultColor: "light-dark()"
  })

  return {
    code: trimmed,
    lines: tokens.map((line) =>
      line.map((token) =>
        [token.content, token.htmlStyle?.color ?? ""] as const
      )
    )
  }
}

/** Code, split into lines of coloured tokens. */
export class HighlightCode
  extends Query.Service<HighlightCode>()("site/HighlightCode", {
    args: { code: Schema.String, lang: CodeLanguage },
    success: HighlightedCode,
    error: Schema.Never,
    staleTime: "1 hour"
  })
{
  static readonly layer = this.toLayer(({ code, lang }) =>
    Effect.promise(() => highlight(code, lang))
  )
}

const sources = new Map(
  Object.entries(import.meta.glob<string>(
    ["/src/demos/*.ts", "/registry/new-york/examples/*.ts"],
    { query: "?raw", import: "default" }
  ))
)

/**
 * A demo's source, highlighted: a file name under `src/demos/`, or
 * `registry/<name>.ts` for a registry example.
 */
export class DemoSource extends Query.Service<DemoSource>()("site/DemoSource", {
  args: { file: Schema.String },
  success: HighlightedCode,
  error: Schema.Never,
  staleTime: "1 hour"
}) {
  static readonly layer = this.toLayer(({ file }) =>
    Effect.promise(async () => {
      const load = sources.get(
        file.startsWith("registry/")
          ? `/registry/new-york/examples/${file.slice("registry/".length)}`
          : `/src/demos/${file}`
      )

      return load === undefined
        ? highlight(`// ${file} not found`, "ts")
        : highlight(await load(), "ts")
    })
  )
}
