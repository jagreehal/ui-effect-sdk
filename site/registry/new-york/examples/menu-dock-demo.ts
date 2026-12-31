import {
  BookOpenIcon,
  CalendarIcon,
  ImageIcon,
  MapIcon,
  UserIcon
} from "@/registry/new-york/lib/icons"
import { MenuDock } from "@/registry/new-york/ui/menu-dock"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const items = [
  { value: "routes", label: "Routes", icon: MapIcon },
  { value: "tides", label: "Tides", icon: CalendarIcon },
  { value: "log", label: "Log", icon: BookOpenIcon },
  { value: "photos", label: "Photos", icon: ImageIcon },
  { value: "crew", label: "Crew", icon: UserIcon }
]

const layers = items.slice(0, 3)

const MenuDockDemoMessage = UiSchema.TaggedEnum({
  ChoseSection: { section: Schema.String },
  ChosePane: { pane: Schema.String }
})

export const MenuDockDemo = Html.component({
  name: "MenuDockDemo",
  model: Schema.Struct({ section: Schema.String, pane: Schema.String }),
  message: MenuDockDemoMessage
}).make({
  init: () => ({ section: "routes", pane: "tides" }),
  update: {
    ChoseSection: ($, { section }) => $.evolve({ section: () => section }),
    ChosePane: ($, { pane }) => $.evolve({ pane: () => pane })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-6").children(
      MenuDock(h, {
        label: "Main",
        items,
        value: model.section,
        onChoose: (section) => MenuDockDemoMessage.ChoseSection({ section })
      }),
      MenuDock(h, {
        label: "Side pane",
        items: layers,
        value: model.pane,
        orientation: "vertical",
        onChoose: (pane) => MenuDockDemoMessage.ChosePane({ pane })
      }),
      h.output.class("text-muted-foreground text-sm").children(
        `Showing ${model.section}, with ${model.pane} beside it.`
      )
    )
})
