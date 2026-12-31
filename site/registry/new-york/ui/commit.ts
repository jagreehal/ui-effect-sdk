import { Icon } from "@/registry/new-york/lib/icon"
import { ChevronDownIcon, FileIcon } from "@/registry/new-york/lib/icons"
import { GitCommitHorizontalIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/registry/new-york/ui/collapsible"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * One commit, opening onto its files:
 * `Commit(h).pipe(Collapsible.open(model.open, (open) => Message.ToggledFiles({ open }))).children(CommitHeader(h, ...), CommitFiles(h).children(...))`.
 * Register its elements once: `import "@ui-sdk/web/collapsible"`.
 */
export const Commit = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  Collapsible(h).class(
    cn(
      "group/commit bg-card text-card-foreground block w-full min-w-0 overflow-hidden rounded-xl border text-sm wrap-anywhere",
      options.class
    )
  )

export { Collapsible }

/** The message, then the hash, the author and the time. Its children are buttons at the end. */
export const CommitHeader = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly message: string
    readonly hash: string
    readonly author: string
    /** In words, such as `yesterday`. */
    readonly time: string
  },
  ...actions: View.Children<Msg, never>
) =>
  h.div.class("flex items-center gap-1 px-3 py-3").children(
    h.div.class("me-auto min-w-0").children(
      h.p.class("truncate font-medium").children(options.message),
      h.p.class(
        "text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs"
      ).children(
        Icon(h, GitCommitHorizontalIcon, { class: "size-3.5" }),
        h.code.class("font-mono").children(options.hash.slice(0, 7)),
        h.span.attr("aria-hidden", "true").children("·"),
        h.span.children(options.author),
        h.span.attr("aria-hidden", "true").children("·"),
        h.span.children(options.time)
      )
    ),
    ...actions,
    CollapsibleTrigger(h)(
      h.button
        .class(
          "group/commit-files text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 grid size-8 shrink-0 place-items-center rounded-lg outline-none focus-visible:ring-3"
        )
        .attrs({
          type: "button",
          "aria-label": `Changed files in ${options.message}`
        })
        .children(
          Icon(h, ChevronDownIcon, {
            class:
              "size-4 transition-transform group-aria-expanded/commit-files:rotate-180 motion-reduce:transition-none"
          })
        )
    )
  )

/** The files the commit changed. */
export const CommitFiles = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  CollapsibleContent(h, { class: cn("border-t p-2", options.class) })

const statuses = {
  added: {
    letter: "A",
    class: "text-emerald-700 dark:text-emerald-400"
  },
  modified: { letter: "M", class: "text-amber-700 dark:text-amber-400" },
  deleted: { letter: "D", class: "text-destructive" },
  renamed: { letter: "R", class: "text-sky-700 dark:text-sky-400" }
} as const

export type FileStatus = keyof typeof statuses

/** `A`, `M`, `D` or `R`, read as the word. */
export const FileStatusLetter = <Msg>(h: Html.H<Msg>, status: FileStatus) =>
  h.span.class(
    cn("shrink-0 font-mono text-xs font-medium", statuses[status].class)
  ).children(
    h.span.attr("aria-hidden", "true").children(statuses[status].letter),
    h.span.class("sr-only").children(status)
  )

/** One file and how many lines it gained and lost: `CommitFile(h, { path: "src/app.ts", status: "modified", added: 12, removed: 3 })`. */
export const CommitFile = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly path: string
    readonly status: FileStatus
    readonly added?: number | undefined
    readonly removed?: number | undefined
  }
) => {
  const { added = 0, path, removed = 0, status } = options

  return h.div.class(
    "hover:bg-muted/50 flex items-center gap-2 rounded-md px-2 py-1.5 font-mono text-xs"
  ).children(
    FileStatusLetter(h, status),
    Icon(h, FileIcon, { class: "text-muted-foreground size-3.5 shrink-0" }),
    h.span.class("me-auto truncate").attr("dir", "ltr").children(path),
    added > 0 &&
      h.span.class("text-emerald-700 dark:text-emerald-400").children(
        `+${added}`,
        h.span.class("sr-only").children(" lines added")
      ),
    removed > 0 &&
      h.span.class("text-destructive").children(
        `−${removed}`,
        h.span.class("sr-only").children(" lines removed")
      )
  )
}
