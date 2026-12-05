import { Icon } from "#site/lib/icon"
import { SearchIcon } from "#site/lib/icons"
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
  CommandList
} from "ui-effect-sdk/command"

export const entries = ["command"]

// The generated binding leaves `action` untyped, so type the command that ran.
const CommandPalette = Html.customElement({
  tag: Command.tag,
  events: { ...Command.events, action: Schema.Struct({ value: Schema.String }) }
})

const commands = [
  { value: "new-issue", label: "New issue" },
  { value: "assign-me", label: "Assign to me" },
  { value: "archive", label: "Archive project" },
  { value: "delete", label: "Delete workspace" }
]

const Message = UiSchema.TaggedEnum({
  Ran: { command: Schema.String }
})

export const Demo = Html.component({
  name: "ShowcaseCommand",
  model: Schema.Struct({ log: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ log: [] }),
  update: {
    // Refused: deleting a workspace never runs from the palette.
    Ran: ($, { command }) =>
      $.evolve({
        log: (log) =>
          [
            command === "delete" ? "delete: refused" : command,
            ...log
          ].slice(0, 3)
      })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").class("w-full").children(
      h.div.class("flex flex-col gap-1").children(
        h.h3.class("text-base font-semibold").children("Command palette"),
        h.p.class("text-muted-foreground text-sm").children(
          "Every command passes through update first."
        )
      ),
      CommandPalette(h)
        .attr("aria-label", "Commands")
        .on("action", ({ value }) => Message.Ran({ command: value }))
        .children(
          h.div.attr("data-slot", "row").children(
            Icon(h, SearchIcon),
            CommandInput(h)(
              h.input.attrs({
                "aria-label": "Search commands",
                placeholder: "Search commands..."
              })
            )
          ),
          CommandEmpty(h)("No results found."),
          CommandList(h)(
            CommandGroup(h)(
              CommandGroupLabel(h)("Project"),
              ...commands.map((command) =>
                CommandItem(h).attr("value", command.value).children(
                  command.label
                )
              )
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Ran: ${model.log.length === 0 ? "nothing yet" : model.log.join(", ")}`
      )
    )
})
