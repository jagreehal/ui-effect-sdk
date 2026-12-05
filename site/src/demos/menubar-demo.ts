import { Icon } from "#site/lib/icon"
import { CheckIcon, ChevronRightIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroupLabel,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger
} from "ui-effect-sdk/menu"
import { Menubar } from "ui-effect-sdk/menubar"

// The @ui-sdk/web entries this demo uses. The site imports them once
// hydration has started.
export const entries = ["menubar", "menu"]

// The chosen item's value; the generated binding leaves `action` untyped.
const ActionMenu = Html.customElement({
  tag: Menu.tag,
  properties: Menu.properties,
  events: { ...Menu.events, action: Schema.Struct({ value: Schema.String }) }
})

const recent = ["Q3 roadmap", "Launch checklist", "Offsite notes"]

const appearances = ["Light", "Dark", "System"]

const Message = UiSchema.TaggedEnum({
  ChoseCommand: { command: Schema.String },
  ToggledRuler: { on: Schema.Boolean },
  ToggledWordCount: { on: Schema.Boolean },
  ChoseAppearance: { appearance: Schema.String }
})

export const Demo = Html.component({
  name: "MenubarDemo",
  model: Schema.Struct({
    command: Schema.String,
    ruler: Schema.Boolean,
    wordCount: Schema.Boolean,
    appearance: Schema.String
  }),
  message: Message
}).make({
  init: () => ({
    command: "nothing yet",
    ruler: false,
    wordCount: true,
    appearance: "System"
  }),
  update: {
    ChoseCommand: ($, { command }) => $.evolve({ command: () => command }),
    ToggledRuler: ($, { on }) => $.evolve({ ruler: () => on }),
    ToggledWordCount: ($, { on }) => $.evolve({ wordCount: () => on }),
    ChoseAppearance: ($, { appearance }) =>
      $.evolve({ appearance: () => appearance })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Menubar(h).attr("aria-label", "Document").children(
        ActionMenu(h)
          .on("action", ({ value }) => Message.ChoseCommand({ command: value }))
          .children(
            MenuTrigger(h)(h.button.attr("type", "button").children("File")),
            MenuContent(h)(
              MenuItem(h).attr("value", "New document").attr(
                "shortcut",
                "mod+n"
              ).children("New Document"),
              MenuItem(h).attr("value", "Open").attr("shortcut", "mod+o")
                .children("Open…"),
              MenuSub(h)(
                MenuSubTrigger(h)("Open Recent", Icon(h, ChevronRightIcon)),
                MenuSubContent(h)(
                  ...recent.map((name) =>
                    MenuItem(h).attr("value", name).children(name)
                  )
                )
              ),
              MenuSeparator(h),
              MenuItem(h).attr("value", "Print").attr("shortcut", "mod+p")
                .children("Print…")
            )
          ),
        ActionMenu(h)
          .on("action", ({ value }) => Message.ChoseCommand({ command: value }))
          .children(
            MenuTrigger(h)(h.button.attr("type", "button").children("Edit")),
            MenuContent(h)(
              MenuItem(h).attr("value", "Undo").attr("shortcut", "mod+z")
                .children("Undo"),
              MenuItem(h).attr("value", "Redo").attr("shortcut", "mod+shift+z")
                .children("Redo"),
              MenuSeparator(h),
              MenuItem(h).attr("value", "Cut").attr("shortcut", "mod+x")
                .children("Cut"),
              MenuItem(h).attr("value", "Copy").attr("shortcut", "mod+c")
                .children("Copy"),
              MenuItem(h).attr("value", "Paste").attr("shortcut", "mod+v")
                .children("Paste")
            )
          ),
        Menu(h)(
          MenuTrigger(h)(h.button.attr("type", "button").children("View")),
          MenuContent(h)(
            MenuCheckboxItem(h)
              .attr("value", "Ruler")
              .pipe(
                MenuCheckboxItem.checked(
                  model.ruler,
                  (on) => Message.ToggledRuler({ on })
                )
              )
              .children(MenuItemIndicator(h)(Icon(h, CheckIcon)), "Show Ruler"),
            MenuCheckboxItem(h)
              .attr("value", "Word count")
              .pipe(
                MenuCheckboxItem.checked(
                  model.wordCount,
                  (on) => Message.ToggledWordCount({ on })
                )
              )
              .children(
                MenuItemIndicator(h)(Icon(h, CheckIcon)),
                "Show Word Count"
              ),
            MenuSeparator(h),
            MenuRadioGroup(h)
              .pipe(
                MenuRadioGroup.value(
                  model.appearance,
                  (appearance) => Message.ChoseAppearance({ appearance })
                )
              )
              .children(
                MenuGroupLabel(h)("Appearance"),
                ...appearances.map((appearance) =>
                  MenuRadioItem(h).attr("value", appearance).children(
                    MenuItemIndicator(h),
                    appearance
                  )
                )
              )
          )
        )
      ),
      h.output.attr("data-slot", "output").children(
        `Model: chose ${model.command}, ruler ${
          model.ruler ? "on" : "off"
        }, word count ${
          model.wordCount ? "on" : "off"
        }, ${model.appearance} appearance`
      )
    )
})
