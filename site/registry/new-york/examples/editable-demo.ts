import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/registry/new-york/ui/card"
import { Editable } from "@/registry/new-york/ui/editable"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const EditableDemoMessage = UiSchema.TaggedEnum({
  RenamedUser: { name: Schema.String },
  ChangedHandle: { handle: Schema.String }
})

export const EditableDemo = Html.component({
  name: "EditableDemo",
  model: Schema.Struct({
    name: Schema.String,
    handle: Schema.String,
    note: Schema.String
  }),
  message: EditableDemoMessage
}).make({
  init: () => ({
    name: "Kofi Mensah",
    handle: "@kofi",
    note: "Press Enter to save, or Escape to put the old text back."
  }),
  update: {
    // Refused: a name can't be blank.
    RenamedUser: ($, { name }) =>
      name.trim() === ""
        ? $.evolve({ note: () => "A name can't be blank, so it was kept." })
        : $.evolve({
          name: () => name.trim(),
          note: () => `Name is now ${name.trim()}.`
        }),
    // Tidied: a handle starts with one @ and has no spaces.
    ChangedHandle: ($, { handle }) => {
      const tidy = `@${handle.replaceAll(/[\s@]/g, "").toLowerCase()}`

      return tidy === "@"
        ? $.evolve({ note: () => "A handle can't be blank, so it was kept." })
        : $.evolve({
          handle: () => tidy,
          note: () => `Handle is now ${tidy}.`
        })
    }
  },
  view: (h, model) =>
    Card(h, { class: "w-full max-w-sm" }).children(
      CardHeader(h).children(
        CardTitle(h).children("Edit user"),
        CardDescription(h).children("Press a value to change it.")
      ),
      CardContent(h, { class: "flex flex-col gap-3" }).children(
        h.div.children(
          h.p.class("text-sm font-medium").children("Name"),
          Editable(h, {
            key: "name",
            props: { value: model.name, label: "Name" },
            onEmit: {
              Saved: ({ value }) =>
                EditableDemoMessage.RenamedUser({ name: value })
            }
          })
        ),
        h.div.children(
          h.p.class("text-sm font-medium").children("Handle"),
          Editable(h, {
            key: "handle",
            props: { value: model.handle, label: "Handle" },
            onEmit: {
              Saved: ({ value }) =>
                EditableDemoMessage.ChangedHandle({ handle: value })
            }
          })
        ),
        h.output.class("text-muted-foreground text-sm").children(model.note)
      )
    )
})
