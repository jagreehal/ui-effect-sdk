import { Icon } from "@/registry/new-york/lib/icon"
import {
  ChevronRightIcon,
  FileIcon,
  FolderIcon
} from "@/registry/new-york/lib/icons"
import { FolderOpenIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/registry/new-york/ui/collapsible"
import type { FileStatus } from "@/registry/new-york/ui/commit"
import { FileStatusLetter } from "@/registry/new-york/ui/commit"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

const row =
  "hover:bg-muted focus-visible:ring-ring/50 flex h-7 w-full min-w-0 items-center gap-1.5 rounded-md px-2 text-start outline-none focus-visible:ring-3 [&_svg]:size-4 [&_svg]:shrink-0"

/**
 * Files in folders, for the few paths one turn touches; Tab reaches each.
 * For a whole project use `Tree`, which moves with the arrow keys.
 */
export const FileTree = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("flex w-full min-w-0 flex-col text-sm", options.class)).attr(
    "role",
    "group"
  )

/**
 * A folder: `FileTreeFolder(h, { name: "src", open: model.src, onToggle: (open) => Message.ToggledFolder({ open }) }, FileTreeFile(h, ...))`.
 * Register its elements once: `import "@ui-sdk/web/collapsible"`.
 */
export const FileTreeFolder = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly name: string
    readonly open: boolean
    readonly onToggle: (open: boolean) => Msg
  },
  ...children: View.Children<Msg, never>
) =>
  Collapsible(h)
    .class("block")
    .pipe(Collapsible.open(options.open, options.onToggle))
    .children(
      CollapsibleTrigger(h)(
        h.button.class(cn("group/folder", row)).attr("type", "button").children(
          Icon(h, ChevronRightIcon, {
            class:
              "text-muted-foreground transition-transform group-aria-expanded/folder:rotate-90 motion-reduce:transition-none rtl:rotate-180 rtl:group-aria-expanded/folder:rotate-90"
          }),
          Icon(h, options.open ? FolderOpenIcon : FolderIcon, {
            class: "text-muted-foreground"
          }),
          h.span.class("truncate").children(options.name)
        )
      ),
      CollapsibleContent(h, { class: "ps-4" }).children(...children)
    )

/** A file, with what changed: `FileTreeFile(h, { name: "app.ts", status: "modified", current: true }).on("click", Message.PickedFile({ path }))`. */
export const FileTreeFile = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly name: string
    readonly current?: boolean | undefined
    readonly status?: FileStatus | undefined
  }
) =>
  h.button
    .class(
      cn(
        row,
        "aria-[current]:bg-accent aria-[current]:text-accent-foreground ps-[1.875rem]"
      )
    )
    .attrs({
      type: "button",
      "aria-current": options.current === true ? "true" : undefined
    })
    .children(
      Icon(h, FileIcon, { class: "text-muted-foreground" }),
      h.span.class("me-auto truncate").children(options.name),
      options.status !== undefined && FileStatusLetter(h, options.status)
    )
