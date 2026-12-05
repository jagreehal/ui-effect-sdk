import { Icon } from "#site/lib/icon"
import { FileIcon, UploadIcon, XIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  FileInput,
  FileInputDropzone,
  FileInputTrigger
} from "ui-effect-sdk/file-input"

export const entries = ["file-input"]

const Files = Schema.Array(Schema.instanceOf(File))

const Message = UiSchema.TaggedEnum({
  ChoseFiles: { files: Files, source: Schema.String },
  RemovedFile: { index: Schema.Number }
})

const size = (bytes: number): string => {
  if (bytes < 1024) {
    return `${bytes} B`
  }

  return bytes < 1024 * 1024
    ? `${Math.round(bytes / 1024)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export const Demo = Html.component({
  name: "FileInputDemo",
  model: Schema.Struct({ files: Files, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ files: [], source: "none yet" }),
  update: {
    ChoseFiles: ($, { files, source }) =>
      $.evolve({ files: () => files, source: () => source }),
    RemovedFile: ($, { index }) =>
      $.evolve({ files: (files) => files.filter((_, i) => i !== index) })
  },
  // The Model holds the files, so the view lists them with ui-sdk's list styling.
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      FileInput(h)
        .prop("multiple", true)
        .pipe(
          FileInput.value(
            Files,
            model.files,
            (files, { source }) => Message.ChoseFiles({ files, source })
          )
        )
        .children(
          FileInputDropzone(h)(
            Icon(h, UploadIcon),
            h.p("Drag and drop files here"),
            h.p.attr("data-slot", "hint").children(
              "Or paste them from your clipboard."
            ),
            FileInputTrigger(h)(
              h.button.attr("type", "button").children("Browse Files")
            )
          ),
          h.div.attrs({
            "data-slot": "file-input-list",
            role: "list",
            "aria-label": "Files"
          }).children(
            ...model.files.map((file, index) =>
              h.div.attrs({ "data-slot": "file-input-item", role: "listitem" })
                .key(`${index}-${file.name}`).children(
                  Icon(h, FileIcon),
                  h.span(file.name),
                  h.span.attr("data-slot", "hint").children(size(file.size)),
                  h.button
                    .attrs({
                      type: "button",
                      "data-slot": "file-input-item-remove",
                      "aria-label": `Remove ${file.name}`
                    })
                    .on("click", Message.RemovedFile({ index }))
                    .children(Icon(h, XIcon))
                )
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.files.length} ${
          model.files.length === 1 ? "file" : "files"
        }, last change from ${model.source}`
      )
    )
})
