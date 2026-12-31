// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/menubar" and import "@ui-sdk/web/menu"
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
  MenuCheckboxItemElement
} from "@/registry/new-york/ui/menubar"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const MenubarDemoMessage = UiSchema.TaggedEnum({
  ChoseAction: { action: Schema.String },
  ToggledDepths: { shown: Schema.Boolean },
  ToggledLights: { shown: Schema.Boolean },
  ChoseUnits: { units: Schema.String }
})

export const MenubarDemo = Html.component({
  name: "MenubarDemo",
  model: Schema.Struct({
    depths: Schema.Boolean,
    lights: Schema.Boolean,
    units: Schema.String,
    // Whether there's something for Undo to undo.
    edited: Schema.Boolean,
    note: Schema.String
  }),
  message: MenubarDemoMessage
}).make({
  init: () => ({
    depths: true,
    lights: false,
    units: "metres",
    edited: false,
    note: "Chart of the north bay"
  }),
  update: {
    ChoseAction: ($, { action }) =>
      $.evolve({
        // Only Undo takes the paste back.
        edited: (edited) =>
          action === "Paste waypoint" || (edited && action !== "Undo"),
        note: () => `Chose ${action}.`
      }),
    ToggledDepths: ($, { shown }) =>
      $.evolve({
        depths: () => shown,
        note: () => `Depths ${shown ? "shown" : "hidden"}.`
      }),
    ToggledLights: ($, { shown }) =>
      $.evolve({
        lights: () => shown,
        note: () => `Lighthouses ${shown ? "shown" : "hidden"}.`
      }),
    ChoseUnits: ($, { units }) =>
      $.evolve({ units: () => units, note: () => `Depths in ${units}.` })
  },
  view: (h, model) => {
    const menu = (label: string) =>
      MenubarMenu(h).key(label).on(
        "action",
        ({ value }) => MenubarDemoMessage.ChoseAction({ action: value })
      )

    return h.div.class("flex flex-col items-center gap-4").children(
      Menubar(h).attr("aria-label", "Chart").children(
        menu("File").children(
          MenubarTrigger(h, "File"),
          MenubarContent(h, { class: "w-48" }).children(
            MenubarItem(h).attr("value", "New chart").children(
              "New chart",
              MenubarShortcut(h).children("⌘N")
            ),
            MenubarItem(h).attr("value", "Open").children(
              "Open…",
              MenubarShortcut(h).children("⌘O")
            ),
            MenubarSeparator(h),
            MenubarSub(h)(
              MenubarSubTrigger(h, "Share"),
              MenubarSubContent(h).children(
                MenubarItem(h).attr("value", "Copy link").children("Copy link"),
                MenubarItem(h).attr("value", "Send to crew").children(
                  "Send to crew"
                )
              )
            ),
            MenubarSeparator(h),
            MenubarItem(h).attr("value", "Print").children(
              "Print…",
              MenubarShortcut(h).children("⌘P")
            )
          )
        ),
        menu("Edit").children(
          MenubarTrigger(h, "Edit"),
          MenubarContent(h, { class: "w-48" }).children(
            MenubarItem(h)
              .attrs({
                value: "Undo",
                disabled: model.edited ? undefined : ""
              })
              .children("Undo", MenubarShortcut(h).children("⌘Z")),
            MenubarItem(h).attr("value", "Paste waypoint").children(
              "Paste waypoint",
              MenubarShortcut(h).children("⌘V")
            )
          )
        ),
        menu("View").children(
          MenubarTrigger(h, "View"),
          MenubarContent(h, { class: "w-44" }).children(
            MenubarCheckboxItem(h, "Depths").attr("value", "depths").pipe(
              MenuCheckboxItemElement.checked(
                model.depths,
                (shown) => MenubarDemoMessage.ToggledDepths({ shown })
              )
            ),
            MenubarCheckboxItem(h, "Lighthouses").attr("value", "lights").pipe(
              MenuCheckboxItemElement.checked(
                model.lights,
                (shown) => MenubarDemoMessage.ToggledLights({ shown })
              )
            ),
            MenubarSeparator(h),
            MenubarRadioGroup(h).attr("aria-label", "Units").pipe(
              MenubarRadioGroup.value(
                model.units,
                (units) => MenubarDemoMessage.ChoseUnits({ units })
              )
            ).children(
              MenubarLabel(h).children("Units"),
              MenubarRadioItem(h, "Metres").attr("value", "metres"),
              MenubarRadioItem(h, "Fathoms").attr("value", "fathoms")
            )
          )
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
  }
})
