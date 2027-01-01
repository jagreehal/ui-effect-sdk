import {
  BellIcon,
  HouseIcon,
  SearchIcon,
  SettingsIcon,
  UserIcon
} from "@/registry/new-york/lib/icons"
import { LimelightNav } from "@/registry/new-york/ui/limelight-nav"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const items = [
  { value: "home", label: "Home", icon: HouseIcon },
  { value: "search", label: "Search", icon: SearchIcon },
  { value: "alerts", label: "Alerts", icon: BellIcon },
  { value: "profile", label: "Profile", icon: UserIcon },
  { value: "settings", label: "Settings", icon: SettingsIcon }
]

const LimelightNavDemoMessage = UiSchema.TaggedEnum({
  ChoseSection: { section: Schema.String }
})

export const LimelightNavDemo = Html.component({
  name: "LimelightNavDemo",
  model: Schema.Struct({ section: Schema.String }),
  message: LimelightNavDemoMessage
}).make({
  init: () => ({ section: "home" }),
  update: {
    ChoseSection: ($, { section }) => $.evolve({ section: () => section })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-4").children(
      LimelightNav(h, {
        label: "Main",
        items,
        value: model.section,
        onChoose: (section) => LimelightNavDemoMessage.ChoseSection({ section })
      }),
      h.output.class("text-muted-foreground text-sm").children(
        `The light is on ${model.section}.`
      )
    )
})
