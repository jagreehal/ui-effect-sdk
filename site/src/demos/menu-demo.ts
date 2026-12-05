import { Icon } from "#site/lib/icon"
import { ChevronDownIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger
} from "ui-effect-sdk/menu"

// The @ui-sdk/web entries this demo uses. The site imports them once
// hydration has started.
export const entries = ["menu"]

// The chosen item's value; the generated binding leaves `action` untyped.
const ActionMenu = Html.customElement({
  tag: Menu.tag,
  properties: Menu.properties,
  events: { ...Menu.events, action: Schema.Struct({ value: Schema.String }) }
})

const Message = UiSchema.TaggedEnum({
  ToggledMenu: { open: Schema.Boolean, source: Schema.String },
  ChoseItem: { item: Schema.String }
})

export const Demo = Html.component({
  name: "MenuDemo",
  model: Schema.Struct({
    open: Schema.Boolean,
    source: Schema.String,
    chosen: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ open: false, source: "none yet", chosen: "nothing yet" }),
  update: {
    ToggledMenu: ($, { open, source }) =>
      $.evolve({ open: () => open, source: () => source }),
    ChoseItem: ($, { item }) => $.evolve({ chosen: () => item })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      ActionMenu(h)
        .pipe(
          Menu.open(
            model.open,
            (open, { source }) => Message.ToggledMenu({ open, source })
          )
        )
        .on("action", ({ value }) => Message.ChoseItem({ item: value }))
        .children(
          MenuTrigger(h)(
            h.button.attr("type", "button").children(
              "Project",
              Icon(h, ChevronDownIcon)
            )
          ),
          MenuContent(h)(
            MenuGroup(h)(
              MenuGroupLabel(h)("Project"),
              MenuItem(h).attr("value", "Overview").children("Overview"),
              MenuItem(h).attr("value", "Members").children("Members"),
              MenuItem(h).attr("value", "Settings").children("Settings")
            ),
            MenuSeparator(h),
            MenuGroup(h)(
              MenuGroupLabel(h)("Help"),
              MenuItem(h).attr("value", "Documentation").children(
                "Documentation"
              ),
              MenuItem(h).attr("value", "Send feedback").children(
                "Send feedback"
              )
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${
          model.open ? "open" : "closed"
        } (from ${model.source}), chose ${model.chosen}`
      )
    )
})
