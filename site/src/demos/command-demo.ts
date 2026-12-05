import type { IconData } from "#site/lib/icon"
import { Icon } from "#site/lib/icon"
import {
  CalculatorIcon,
  CalendarIcon,
  CreditCardIcon,
  SearchIcon,
  SettingsIcon,
  SmileIcon,
  UserIcon
} from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandList,
  CommandSeparator,
  CommandShortcut
} from "ui-effect-sdk/command"

export const entries = ["command"]

// The generated binding leaves `action` untyped, so type the command that ran.
const CommandPalette = Html.customElement({
  tag: Command.tag,
  events: { ...Command.events, action: Schema.Struct({ value: Schema.String }) }
})

interface Entry {
  readonly value: string
  readonly label: string
  readonly icon: IconData
  readonly shortcut?: string
  readonly disabled?: boolean
}

const suggestions: ReadonlyArray<Entry> = [
  { value: "calendar", label: "Calendar", icon: CalendarIcon },
  { value: "emoji", label: "Search Emoji", icon: SmileIcon },
  {
    value: "calculator",
    label: "Calculator",
    icon: CalculatorIcon,
    disabled: true
  }
]

const settings: ReadonlyArray<Entry> = [
  { value: "profile", label: "Profile", icon: UserIcon, shortcut: "mod+p" },
  {
    value: "billing",
    label: "Billing",
    icon: CreditCardIcon,
    shortcut: "mod+b"
  },
  {
    value: "settings",
    label: "Settings",
    icon: SettingsIcon,
    shortcut: "mod+s"
  }
]

const Message = UiSchema.TaggedEnum({
  RanCommand: { command: Schema.String }
})

export const Demo = Html.component({
  name: "CommandDemo",
  model: Schema.Struct({ ran: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ ran: null }),
  update: {
    RanCommand: ($, { command }) => $.evolve({ ran: () => command })
  },
  view: (h, model) => {
    const item = (entry: Entry) =>
      CommandItem(h)
        .attr("value", entry.value)
        .prop("disabled", entry.disabled === true)
        .attr("shortcut", entry.shortcut)
        .children(
          CommandItemIcon(h)(Icon(h, entry.icon)),
          h.span(entry.label),
          entry.shortcut === undefined ? null : CommandShortcut(h)
        )

    return h.div.attr("data-slot", "stack").children(
      CommandPalette(h)
        .attr("aria-label", "Commands")
        .on("action", ({ value }) => Message.RanCommand({ command: value }))
        .children(
          h.div.attr("data-slot", "row").children(
            Icon(h, SearchIcon),
            CommandInput(h)(
              h.input.attrs({
                "aria-label": "Search commands",
                placeholder: "Type a command or search..."
              })
            )
          ),
          CommandEmpty(h)("No results found."),
          CommandList(h)(
            CommandGroup(h)(
              CommandGroupLabel(h)("Suggestions"),
              ...suggestions.map((entry) => item(entry))
            ),
            CommandSeparator(h),
            CommandGroup(h)(
              CommandGroupLabel(h)("Settings"),
              ...settings.map((entry) => item(entry))
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: last ran ${model.ran ?? "nothing yet"}`
      )
    )
  }
})
