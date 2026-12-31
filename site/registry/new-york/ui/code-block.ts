// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/** A frame for code: `CodeBlock(h).children(CodeBlockHeader(h)..., CodeBlockContent(h, { text }))`. */
export const CodeBlock = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly variant?: "default" | "destructive" | undefined
    readonly size?: "default" | "sm" | undefined
  } = {}
) =>
  h.div
    .class(
      cn(
        "group/code-block border-input text-foreground dark:bg-input/30 relative flex w-full min-w-0 flex-col overflow-hidden rounded-lg border text-sm data-[size=sm]:text-xs data-[variant=destructive]:border-destructive/40 data-[variant=destructive]:text-destructive",
        options.class
      )
    )
    .attrs({
      "data-variant": options.variant ?? "default",
      "data-size": options.size ?? "default"
    })

/** The title at the start and `CodeBlockActions` at the end. */
export const CodeBlockHeader = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(
    cn(
      "text-muted-foreground flex min-w-0 shrink-0 items-center gap-2 px-3 pt-2.5",
      options.class
    )
  )

export const CodeBlockTitle = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(
    cn(
      "text-foreground flex min-w-0 items-center gap-1.5 truncate font-medium [&_svg]:size-3.5 [&_svg]:shrink-0",
      options.class
    )
  )

export const CodeBlockActions = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => h.div.class(cn("ms-auto flex shrink-0 items-center gap-1", options.class))

const kinds = {
  keyword: "text-rose-700 dark:text-rose-300",
  string: "text-sky-700 dark:text-sky-300",
  number: "text-orange-700 dark:text-orange-300",
  comment: "text-muted-foreground italic",
  name: "text-violet-700 dark:text-violet-300",
  plain: ""
} as const

export type TokenKind = keyof typeof kinds

const keyword =
  /^(?:as|async|await|class|const|def|else|export|extends|False|finally|for|from|function|if|implements|import|in|interface|let|new|None|not|null|of|return|True|true|false|try|catch|type|undefined|var|while|with|yield)$/

const run =
  /\/\/.*|\/\*.*?\*\/|<!--.*?-->|<\/?[a-z][\w-]*|#(?=[\s!]|$).*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b\d[\d_.]*\b|[\w$]+\(?/g

const kindOf = (text: string): TokenKind => {
  if (/^(?:\/\/|\/\*|<!--|#)/.test(text)) {
    return "comment"
  }

  if (text.startsWith("<")) {
    return "name"
  }

  if (/^["'`]/.test(text)) {
    return "string"
  }

  if (/^\d/.test(text)) {
    return "number"
  }

  return text.endsWith("(") ? "name" : "plain"
}

/**
 * One line of code as colored runs, for JavaScript-like and Python-like code.
 * It reads line by line, so a comment or string has its color when it fits on
 * one line. For a full grammar, use a highlighter such as Shiki.
 */
export const tokenize = (
  line: string
): ReadonlyArray<readonly [string, TokenKind]> => {
  const out: Array<readonly [string, TokenKind]> = []
  let end = 0

  // Markup's text is prose, so "for" in it isn't a keyword.
  const markup = /^\s*</.test(line)

  for (const match of line.matchAll(run)) {
    // `from: string` names a property.
    const word = markup || line[match.index + match[0].length] === ":"
      ? "plain"
      : "keyword"

    // A call's `(` is found with its name, but isn't colored with it.
    const kind = kindOf(match[0])

    const text = match[0].endsWith("(") && kind !== "comment" &&
        kind !== "string"
      ? match[0].slice(0, -1)
      : match[0]

    out.push(
      [line.slice(end, match.index), "plain"],
      [
        text,
        keyword.test(text) ? word : kind
      ]
    )
    end = match.index + text.length
  }

  out.push([line.slice(end), "plain"])

  return out.filter(([text]) => text !== "")
}

/** A line's runs, colored. */
export const CodeTokens = <Msg>(h: Html.H<Msg>, line: string) =>
  tokenize(line).map(([text, kind], index) =>
    h.span.key(String(index)).class(kinds[kind]).children(text)
  )

const marks = {
  added:
    "bg-emerald-500/10 before:text-emerald-600 dark:before:text-emerald-400",
  removed: "bg-destructive/10 before:text-destructive",
  highlighted: "bg-muted"
} as const

/**
 * The code, one row per line. `lineNumbers` numbers them, `marks` colors
 * lines (counted from 1), and `highlight: false` leaves plain output alone.
 */
export const CodeBlockContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly text: string
    readonly lineNumbers?: boolean | undefined
    readonly wrap?: boolean | undefined
    readonly highlight?: boolean | undefined
    readonly marks?: Readonly<Record<number, keyof typeof marks>> | undefined
    readonly label?: string | undefined
  }
) =>
  h.pre
    .class(
      cn(
        "focus-visible:ring-ring/50 min-h-0 min-w-0 overflow-auto rounded-[inherit] py-3 text-start font-mono leading-relaxed outline-none [font-variant-ligatures:none] focus-visible:ring-3 focus-visible:ring-inset",
        options.wrap === true && "wrap-break-word whitespace-pre-wrap",
        options.class
      )
    )
    .attrs({
      dir: "ltr",
      tabindex: "0",
      role: "region",
      "aria-label": options.label ?? "Code"
    })
    .children(
      h.code.class(cn("grid", options.wrap !== true && "min-w-max")).children(
        options.text.replace(/\n$/, "").split("\n").map((line, index) => {
          const mark = options.marks?.[index + 1]

          return h.span
            .key(String(index))
            .class(
              cn(
                "block min-h-lh px-3",
                options.lineNumbers === true && "flex gap-4",
                mark !== undefined && marks[mark]
              )
            )
            .children(
              options.lineNumbers === true &&
                h.span.class(
                  "text-muted-foreground w-5 shrink-0 text-end select-none"
                ).attr("aria-hidden", "true").children(String(index + 1)),
              h.span.children(
                options.highlight === false ? line : CodeTokens(h, line)
              )
            )
        })
      )
    )
