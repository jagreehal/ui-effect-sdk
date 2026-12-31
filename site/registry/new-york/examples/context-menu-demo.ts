// Register the elements once, at your app's entry point: import "@ui-sdk/web/menu"
import { Icon } from "@/registry/new-york/lib/icon"
import { FileTextIcon, LockIcon, StarIcon } from "@/registry/new-york/lib/icons"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  MenuCheckboxItemElement
} from "@/registry/new-york/ui/context-menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const File = Schema.Struct({
  name: Schema.String,
  starred: Schema.Boolean,
  access: Schema.String
})

const ContextMenuDemoMessage = UiSchema.TaggedEnum({
  ChoseAction: { name: Schema.String, action: Schema.String },
  ToggledStar: { name: Schema.String, starred: Schema.Boolean },
  ChoseAccess: { name: Schema.String, access: Schema.String }
})

export const ContextMenuDemo = Html.component({
  name: "ContextMenuDemo",
  model: Schema.Struct({ files: Schema.Array(File), note: Schema.String }),
  message: ContextMenuDemoMessage
}).make({
  init: () => ({
    files: [
      { name: "Tide table.pdf", starred: true, access: "read" },
      { name: "Crew list.txt", starred: false, access: "write" },
      { name: "Old route.gpx", starred: false, access: "write" }
    ],
    note: "Right-click a file, or press Shift+F10 on it."
  }),
  update: {
    ChoseAction: ($, { action, name }) => {
      if (action !== "delete") {
        return $.evolve({ note: () => `Chose ${action} for ${name}.` })
      }

      // Refused: a read-only file can't be deleted.
      return $.model.files.some((file) =>
          file.name === name && file.access === "read"
        )
        ? $.evolve({
          note: () => `${name} is read-only. Let people write to it first.`
        })
        : $.evolve({
          files: (files) => files.filter((file) => file.name !== name),
          note: () => `Deleted ${name}.`
        })
    },
    ToggledStar: ($, { name, starred }) =>
      $.evolve({
        files: (files) =>
          files.map((file) => file.name === name ? { ...file, starred } : file),
        note: () => `${starred ? "Starred" : "Unstarred"} ${name}.`
      }),
    ChoseAccess: ($, { access, name }) =>
      $.evolve({
        files: (files) =>
          files.map((file) => file.name === name ? { ...file, access } : file),
        note: () =>
          `${name} is ${access === "read" ? "read-only" : "writable"}.`
      })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-xs flex-col items-center gap-3 text-sm")
      .children(
        h.ul.class("w-full divide-y rounded-lg border").children(
          model.files.map((file) =>
            h.li.key(file.name).children(
              ContextMenu(h).on(
                "action",
                ({ value }) =>
                  ContextMenuDemoMessage.ChoseAction({
                    name: file.name,
                    action: value
                  })
              ).children(
                ContextMenuTrigger(h, {
                  class:
                    "data-open:bg-muted flex cursor-default items-center gap-2 rounded-lg px-3 py-2.5"
                }).attrs({ role: "group", "aria-label": file.name }).children(
                  Icon(h, FileTextIcon, {
                    class: "text-muted-foreground size-4"
                  }),
                  h.span.class("flex-1 truncate").children(file.name),
                  file.access === "read" &&
                    Icon(h, LockIcon, {
                      class: "text-muted-foreground size-3.5"
                    }),
                  file.starred &&
                    Icon(h, StarIcon, {
                      class: "size-3.5 fill-amber-400 text-amber-500"
                    })
                ),
                ContextMenuContent(h, { class: "w-44" }).children(
                  ContextMenuItem(h).attr("value", "rename").children(
                    "Rename",
                    ContextMenuShortcut(h).children("F2")
                  ),
                  ContextMenuCheckboxItem(h, "Starred").attr("value", "star")
                    .pipe(
                      MenuCheckboxItemElement.checked(
                        file.starred,
                        (starred) =>
                          ContextMenuDemoMessage.ToggledStar({
                            name: file.name,
                            starred
                          })
                      )
                    ),
                  ContextMenuSub(h)(
                    ContextMenuSubTrigger(h, "Send to"),
                    ContextMenuSubContent(h).children(
                      ContextMenuItem(h).attr("value", "send to phone")
                        .children("Phone"),
                      ContextMenuItem(h).attr("value", "send to plotter")
                        .children("Chart plotter")
                    )
                  ),
                  ContextMenuSeparator(h),
                  ContextMenuRadioGroup(h).attr("aria-label", "Access").pipe(
                    ContextMenuRadioGroup.value(
                      file.access,
                      (access) =>
                        ContextMenuDemoMessage.ChoseAccess({
                          name: file.name,
                          access
                        })
                    )
                  ).children(
                    ContextMenuLabel(h).children("Crew can"),
                    ContextMenuRadioItem(h, "Read").attr("value", "read"),
                    ContextMenuRadioItem(h, "Read and write").attr(
                      "value",
                      "write"
                    )
                  ),
                  ContextMenuSeparator(h),
                  ContextMenuItem(h).attrs({ value: "delete", destructive: "" })
                    .children("Delete")
                )
              )
            )
          )
        ),
        h.output.class("text-muted-foreground text-center").children(model.note)
      )
})
