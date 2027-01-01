// Register the elements once, at your app's entry point: import "@ui-sdk/web/file-input"
import { Icon } from "@/registry/new-york/lib/icon"
import { UploadIcon } from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  FileInput,
  Files,
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadList,
  FileUploadTrigger,
  Rejections
} from "@/registry/new-york/ui/file-upload"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const MAX_FILES = 3

const reasons = new Map([
  ["file-type", "isn't a PNG, JPG or PDF"],
  ["file-too-large", "is over 1 MB"],
  ["too-many-files", `would make more than ${MAX_FILES}`]
])

const FileUploadDemoMessage = UiSchema.TaggedEnum({
  ChoseFiles: { files: Files },
  RefusedFiles: { rejections: Rejections },
  RemovedFile: { index: Schema.Number }
})

export const FileUploadDemo = Html.component({
  name: "FileUploadDemo",
  model: Schema.Struct({
    files: Files,
    refused: Schema.Array(Schema.String)
  }),
  message: FileUploadDemoMessage
}).make({
  init: () => ({ files: [], refused: [] }),
  update: {
    ChoseFiles: ($, { files }) =>
      $.evolve({ files: () => files, refused: () => [] }),
    // Comes after `ChoseFiles`, with the files the rules kept out.
    RefusedFiles: ($, { rejections }) =>
      $.evolve({
        refused: () =>
          rejections.map(({ file, reasons: why }) =>
            `${file.name} ${
              why.map((key) => reasons.get(key) ?? key).join(" and ")
            }.`
          )
      }),
    RemovedFile: ($, { index }) =>
      $.evolve({
        files: (files) => files.filter((_, at) => at !== index),
        refused: () => []
      })
  },
  view: (h, model) =>
    FileUpload(h)
      .class("flex w-full max-w-sm flex-col gap-3")
      .attrs({
        multiple: "",
        accept: "image/png,image/jpeg,.pdf",
        "max-size": String(1024 * 1024),
        "max-files": String(MAX_FILES)
      })
      .pipe(
        FileInput.value(
          Files,
          model.files,
          (files) => FileUploadDemoMessage.ChoseFiles({ files })
        )
      )
      .on(
        "reject",
        ({ value }) => FileUploadDemoMessage.RefusedFiles({ rejections: value })
      )
      .children(
        FileUploadDropzone(h).children(
          h.span.class(
            "bg-muted text-muted-foreground grid size-10 place-items-center rounded-lg [&_svg]:size-5"
          ).children(Icon(h, UploadIcon)),
          h.p.class("font-medium").children("Add your receipts"),
          h.p.class("text-muted-foreground").children(
            `Drop, paste or browse. PNG, JPG or PDF, up to 1 MB each, ${MAX_FILES} at most.`
          ),
          FileUploadTrigger(h)(
            Button(h, { variant: "outline", size: "sm" }).children(
              "Browse files"
            )
          )
        ),
        FileUploadList(h).attr("aria-label", "Receipts").children(
          ...model.files.map((file, index) =>
            FileUploadItem(h, {
              file,
              onRemove: FileUploadDemoMessage.RemovedFile({ index })
            }).key(`${index}-${file.name}`)
          )
        ),
        h.output.class("text-sm").children(
          h.span.class("text-muted-foreground").children(
            `${model.files.length} of ${MAX_FILES} added.`
          ),
          ...model.refused.map((why, index) =>
            h.span.key(String(index)).class("text-destructive block").children(
              why
            )
          )
        )
      )
})
