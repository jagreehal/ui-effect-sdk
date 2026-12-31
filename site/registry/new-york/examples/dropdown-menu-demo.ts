// Register the elements once, at your app's entry point: import "@ui-sdk/web/menu"
import { Button } from "@/registry/new-york/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  MenuCheckboxItemElement
} from "@/registry/new-york/ui/dropdown-menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const DropdownMenuDemoMessage = UiSchema.TaggedEnum({
  ChoseAction: { action: Schema.String },
  ToggledStatusBar: { shown: Schema.Boolean },
  ChosePosition: { position: Schema.String }
})

export const DropdownMenuDemo = Html.component({
  name: "DropdownMenuDemo",
  model: Schema.Struct({
    statusBar: Schema.Boolean,
    position: Schema.String,
    note: Schema.String
  }),
  message: DropdownMenuDemoMessage
}).make({
  init: () => ({
    statusBar: true,
    position: "bottom",
    note: "Nothing chosen yet."
  }),
  update: {
    ChoseAction: ($, { action }) =>
      $.evolve({ note: () => `Chose ${action}.` }),
    ToggledStatusBar: ($, { shown }) =>
      $.evolve({
        statusBar: () => shown,
        note: () => `Status bar ${shown ? "shown" : "hidden"}.`
      }),
    ChosePosition: ($, { position }) =>
      $.evolve({
        position: () => position,
        note: () => `Panel at the ${position}.`
      })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-3").children(
      DropdownMenu(h)
        .on(
          "action",
          ({ value }) => DropdownMenuDemoMessage.ChoseAction({ action: value })
        )
        .children(
          DropdownMenuTrigger(h)(
            Button(h, { variant: "outline" }).children("Open")
          ),
          DropdownMenuContent(h, { class: "w-52" }).children(
            DropdownMenuGroup(h)(
              DropdownMenuLabel(h).children("My account"),
              DropdownMenuItem(h).attr("value", "Profile").children(
                "Profile",
                DropdownMenuShortcut(h).children("⇧⌘P")
              ),
              DropdownMenuItem(h).attr("value", "Billing").children("Billing"),
              DropdownMenuSub(h)(
                DropdownMenuSubTrigger(h, "Invite"),
                DropdownMenuSubContent(h).children(
                  DropdownMenuItem(h).attr("value", "Email invite").children(
                    "Email"
                  ),
                  DropdownMenuItem(h).attr("value", "Link invite").children(
                    "Link"
                  )
                )
              )
            ),
            DropdownMenuSeparator(h),
            DropdownMenuCheckboxItem(h, "Status bar").attr("value", "status")
              .pipe(
                MenuCheckboxItemElement.checked(
                  model.statusBar,
                  (shown) => DropdownMenuDemoMessage.ToggledStatusBar({ shown })
                )
              ),
            DropdownMenuSeparator(h),
            DropdownMenuRadioGroup(h).attr("aria-label", "Panel position").pipe(
              DropdownMenuRadioGroup.value(
                model.position,
                (position) =>
                  DropdownMenuDemoMessage.ChosePosition({ position })
              )
            ).children(
              DropdownMenuRadioItem(h, "Top").attr("value", "top"),
              DropdownMenuRadioItem(h, "Bottom").attr("value", "bottom")
            ),
            DropdownMenuSeparator(h),
            DropdownMenuItem(h).attrs({ value: "Log out", destructive: "" })
              .children("Log out")
          )
        ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
