import { Icon } from "@/registry/new-york/lib/icon"
import { FileIcon, XIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import {
  FileInput,
  FileInputDropzone,
  FileInputTrigger
} from "ui-effect-sdk/file-input"

/** Files, for a Model field and for `FileInput.value`. */
export const Files = Schema.Array(Schema.instanceOf(File))

/**
 * What `reject` reports for each refused file. A reason is `file-type`,
 * `file-too-large`, `file-too-small` or `too-many-files`.
 */
export const Rejections = Schema.Array(
  Schema.Struct({
    file: Schema.instanceOf(File),
    reasons: Schema.Array(Schema.String)
  })
)

/**
 * The root. `accept`, `max-size` (bytes) and `max-files` are its rules:
 * `FileUpload(h).attrs({ multiple: "", accept: ".pdf", "max-files": "3" }).pipe(FileInput.value(Files, model.files, (files) => Message.ChoseFiles({ files }))).on("reject", ({ value }) => Message.RefusedFiles({ rejections: value }))`.
 * Register its elements once: `import "@ui-sdk/web/file-input"`.
 */
export const FileUpload = Html.customElement({
  tag: FileInput.tag,
  properties: FileInput.properties,
  events: { ...FileInput.events, reject: Schema.Struct({ value: Rejections }) }
})

/** The binding: `FileInput.value` ties the files to the Model. */
export { FileInput }

/** Wraps a button that opens the system's picker: `FileUploadTrigger(h)(Button(h).children("Browse"))`. */
export { FileInputTrigger as FileUploadTrigger }

interface ClassOption {
  readonly class?: string | undefined
}

/** Takes dropped files, and pasted ones while focus is inside. Keep a trigger in it for the keyboard. */
export const FileUploadDropzone = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  FileInputDropzone(h).class(
    cn(
      "data-dragging:border-ring data-dragging:bg-muted/50 data-drag-reject:border-destructive data-drag-reject:bg-destructive/10 flex w-full flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-center text-sm transition-colors data-disabled:opacity-50",
      options.class
    )
  )

/** The list under the drop zone: `FileUploadList(h).attr("aria-label", "Files")`. */
export const FileUploadList = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => h.ul.class(cn("flex w-full flex-col gap-2 empty:hidden", options.class))

const size = (bytes: number): string =>
  Math.ceil(bytes / 1024) < 1024
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`

/** One file's name and size, with a button that removes it: `FileUploadItem(h, { file, onRemove: Message.RemovedFile({ index }) })`. */
export const FileUploadItem = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly file: File; readonly onRemove: Msg }
) =>
  h.li
    .class(
      cn(
        "flex items-center gap-2.5 rounded-lg border py-1.5 ps-3 pe-1.5 text-sm",
        options.class
      )
    )
    .children(
      Icon(h, FileIcon, { class: "text-muted-foreground size-4 shrink-0" }),
      h.span.class("min-w-0 flex-1 truncate").children(options.file.name),
      h.span.class("text-muted-foreground shrink-0 text-xs tabular-nums")
        .children(size(options.file.size)),
      Button(h, { variant: "ghost", size: "icon-sm" })
        .attr("aria-label", `Remove ${options.file.name}`)
        .on("click", options.onRemove)
        .children(Icon(h, XIcon))
    )
