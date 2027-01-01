// Register the elements once, at your app's entry point: import "@ui-sdk/web/toolbar"
import {
  CalendarIcon,
  FolderIcon,
  ImageIcon,
  MapIcon,
  MessageCircleIcon
} from "@/registry/new-york/lib/icons"
import { Dock } from "@/registry/new-york/ui/dock"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const apps = [
  {
    value: "Files",
    icon: FolderIcon,
    class: "bg-linear-to-b from-sky-300 to-sky-500 text-sky-950"
  },
  {
    value: "Messages",
    icon: MessageCircleIcon,
    class: "bg-linear-to-b from-emerald-300 to-emerald-500 text-emerald-950"
  },
  {
    value: "Photos",
    icon: ImageIcon,
    class: "bg-linear-to-b from-amber-200 to-orange-400 text-orange-950"
  },
  {
    value: "Maps",
    icon: MapIcon,
    class: "bg-linear-to-b from-lime-200 to-lime-500 text-lime-950"
  },
  {
    value: "Calendar",
    icon: CalendarIcon,
    class: "bg-linear-to-b from-rose-200 to-rose-400 text-rose-950"
  }
]

const LIMIT = 3

const DockDemoMessage = UiSchema.TaggedEnum({
  PressedApp: { app: Schema.String }
})

export const DockDemo = Html.component({
  name: "DockDemo",
  model: Schema.Struct({
    open: Schema.Array(Schema.String),
    note: Schema.String
  }),
  message: DockDemoMessage
}).make({
  init: () => ({ open: ["Files"], note: "Files is open." }),
  update: {
    PressedApp: ($, { app }) => {
      if ($.model.open.includes(app)) {
        return $.evolve({
          open: (open) => open.filter((name) => name !== app),
          note: () => `Closed ${app}.`
        })
      }

      // Refused: this small computer runs three apps at once.
      return $.model.open.length === LIMIT
        ? $.evolve({
          note: () => `${LIMIT} apps are open. Close one to open ${app}.`
        })
        : $.evolve({
          open: (open) => [...open, app],
          note: () => `Opened ${app}.`
        })
    }
  },
  view: (h, model) =>
    h.div.class("flex w-full flex-col items-center gap-4 pt-16").children(
      Dock(h, {
        props: {
          label: "Apps",
          items: apps.map((app) => ({
            ...app,
            label: app.value,
            open: model.open.includes(app.value)
          }))
        },
        onEmit: {
          Pressed: ({ value }) => DockDemoMessage.PressedApp({ app: value })
        }
      }),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
