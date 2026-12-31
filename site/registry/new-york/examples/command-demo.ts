// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/command" and import "@ui-sdk/web/dialog"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  AudioWaveformIcon,
  CalendarIcon,
  DownloadIcon,
  MapIcon,
  SettingsIcon,
  UserPlusIcon
} from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  Command,
  CommandDialogContent,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut
} from "@/registry/new-york/ui/command"
import {
  Dialog,
  DialogBackdrop,
  DialogTrigger
} from "@/registry/new-york/ui/dialog"
import { Kbd } from "@/registry/new-york/ui/kbd"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const CommandDemoMessage = UiSchema.TaggedEnum({
  RanCommand: { command: Schema.String },
  ToggledPalette: { open: Schema.Boolean }
})

export const CommandDemo = Html.component({
  name: "CommandDemo",
  model: Schema.Struct({ open: Schema.Boolean, note: Schema.String }),
  message: CommandDemoMessage
}).make({
  init: () => ({ open: false, note: "Nothing run yet." }),
  update: {
    // Running one closes the palette, if it came from there.
    RanCommand: ($, { command }) =>
      $.evolve({ open: () => false, note: () => `Ran ${command}.` }),
    ToggledPalette: ($, { open }) => $.evolve({ open: () => open })
  },
  view: (h, model) => {
    const palette = Command(h)
      .on(
        "action",
        ({ value }) => CommandDemoMessage.RanCommand({ command: value })
      )
      .children(
        CommandInput(h, { placeholder: "Find a command…" }),
        CommandEmpty(h).children("No command matches."),
        CommandList(h).children(
          CommandGroup(
            h,
            "Today",
            CommandItem(h).attr("value", "Plan a trip").children(
              Icon(h, MapIcon),
              "Plan a trip"
            ),
            CommandItem(h).attr("value", "Open the tide calendar").children(
              Icon(h, CalendarIcon),
              "Open the tide calendar"
            ),
            CommandItem(h).attrs({ value: "Play the forecast", disabled: "" })
              .children(Icon(h, AudioWaveformIcon), "Play the forecast")
          ),
          CommandSeparator(h),
          CommandGroup(
            h,
            "Crew",
            CommandItem(h).attr("value", "Invite a skipper").children(
              Icon(h, UserPlusIcon),
              "Invite a skipper",
              CommandShortcut(h).children("⌘I")
            ),
            CommandItem(h).attr("value", "Export the logbook").children(
              Icon(h, DownloadIcon),
              "Export the logbook",
              CommandShortcut(h).children("⌘E")
            ),
            CommandItem(h).attr("value", "Change settings").children(
              Icon(h, SettingsIcon),
              "Change settings",
              CommandShortcut(h).children("⌘,")
            )
          )
        )
      )

    return h.div.class("flex w-full flex-col items-center gap-4").children(
      h.div.class(
        "ring-foreground/10 w-full max-w-sm rounded-xl shadow-md ring-1"
      )
        .children(palette),
      Dialog(h).pipe(
        Dialog.open(
          model.open,
          (open) => CommandDemoMessage.ToggledPalette({ open })
        )
      ).children(
        DialogTrigger(h).attr("shortcut", "mod+j").children(
          Button(h, { variant: "outline" }).children(
            "Open as a palette",
            Kbd(h).children("⌘J")
          )
        ),
        DialogBackdrop(h, { class: "transition-none" }),
        CommandDialogContent(h, "Commands", palette)
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
  }
})
