// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import {
  FileTree,
  FileTreeFile,
  FileTreeFolder
} from "@/registry/new-york/ui/file-tree"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const changes = new Map([
  ["src/pages/board.ts", "Shows arrivals in local time."],
  ["src/lib/zones.ts", "New: finds a port's time zone."],
  ["src/lib/utc.ts", "Deleted: nothing uses it."],
  ["package.json", "Unchanged."]
])

const FileTreeDemoMessage = UiSchema.TaggedEnum({
  ToggledFolder: { path: Schema.String, open: Schema.Boolean },
  PickedFile: { path: Schema.String }
})

export const FileTreeDemo = Html.component({
  name: "FileTreeDemo",
  model: Schema.Struct({
    open: Schema.Array(Schema.String),
    file: Schema.String
  }),
  message: FileTreeDemoMessage
}).make({
  init: () => ({
    open: ["src", "src/pages", "src/lib"],
    file: "src/pages/board.ts"
  }),
  update: {
    ToggledFolder: ($, { open, path }) =>
      $.evolve({
        open: (paths) =>
          open ? [...paths, path] : paths.filter((other) => other !== path)
      }),
    PickedFile: ($, { path }) => $.evolve({ file: () => path })
  },
  view: (h, model) => {
    const folder = (path: string) => ({
      name: path.slice(path.lastIndexOf("/") + 1),
      open: model.open.includes(path),
      onToggle: (open: boolean) =>
        FileTreeDemoMessage.ToggledFolder({ path, open })
    })

    const file = (path: string, status?: "added" | "modified" | "deleted") =>
      FileTreeFile(h, {
        name: path.slice(path.lastIndexOf("/") + 1),
        current: path === model.file,
        status
      }).on("click", FileTreeDemoMessage.PickedFile({ path }))

    return h.div.class("flex w-full max-w-xs flex-col gap-3").children(
      FileTree(h).attr("aria-label", "Changed files").children(
        FileTreeFolder(
          h,
          folder("src"),
          FileTreeFolder(
            h,
            folder("src/pages"),
            file("src/pages/board.ts", "modified")
          ),
          FileTreeFolder(
            h,
            folder("src/lib"),
            file("src/lib/zones.ts", "added"),
            file("src/lib/utc.ts", "deleted")
          )
        ),
        file("package.json")
      ),
      h.output.class("text-muted-foreground border-t px-2 pt-3 text-sm")
        .children(
          h.span.class("text-foreground block font-mono text-xs").children(
            model.file
          ),
          changes.get(model.file)
        )
    )
  }
})
