import { Icon } from "@/registry/new-york/lib/icon"
import { ChevronDownIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  Menu
} from "@/registry/new-york/ui/dropdown-menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ModelSelectorMessage = UiSchema.TaggedEnum({
  ToggledMenu: { open: Schema.Boolean },
  PickedOption: { value: Schema.String }
})

/** `Chose` carries the option. The parent's `update` decides whether it takes. */
export const ModelSelectorEvents = UiSchema.TaggedEnum({
  Chose: { value: Schema.String }
})

/**
 * A small menu in a composer that picks one thing for the next message: the
 * model, or how hard it thinks. The choice is the parent's:
 * `ModelSelector(h, { key: "model", props: { label: "Model", value: model.model, groups }, onEmit: { Chose: ({ value }) => Message.ChoseModel({ model: value }) } })`.
 * Register its elements once: `import "@ui-sdk/web/menu"`.
 */
export const ModelSelector = Html.component({
  name: "ModelSelector",
  props: Schema.Struct({
    /** Names the setting for screen readers, before its value. */
    label: Schema.String,
    value: Schema.String,
    groups: Schema.Array(Schema.Struct({
      /** The provider. Leave it out for one plain list. */
      label: Schema.optionalKey(Schema.String),
      options: Schema.Array(
        Schema.Struct({ value: Schema.String, label: Schema.String })
      )
    })),
    /** Text before the value, such as "Effort". */
    prefix: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ModelSelectorMessage,
  events: ModelSelectorEvents
}).make({
  init: () => ({ open: false }),
  update: {
    ToggledMenu: ($, { open }) => $.evolve({ open: () => open }),
    // The parent holds the value, so ui-sdk leaves the menu for us to close.
    PickedOption: ($, { value }) =>
      $.evolve({ open: () => false }).emit(ModelSelectorEvents.Chose({ value }))
  },
  view: (h, model) => {
    const { groups, label, prefix, value } = h.props

    const chosen = groups.flatMap((group) => group.options).find((
      option
    ) => option.value === value)?.label ?? value

    return Menu(h).pipe(
      Menu.open(
        model.open,
        (open) => ModelSelectorMessage.ToggledMenu({ open })
      )
    ).children(
      DropdownMenuTrigger(h)(
        Button(h, {
          variant: "outline",
          size: "sm",
          class: "text-muted-foreground max-w-full"
        })
          .attr("aria-label", `${label}: ${chosen}`)
          .children(
            prefix !== undefined &&
              h.span.class("max-sm:hidden").children(prefix),
            h.span.class("text-foreground truncate").children(chosen),
            Icon(h, ChevronDownIcon)
          )
      ),
      DropdownMenuContent(h, { class: "min-w-40" }).children(
        DropdownMenuRadioGroup(h)
          .attr("aria-label", label)
          .class("block")
          .pipe(
            DropdownMenuRadioGroup.value(
              value,
              (value) => ModelSelectorMessage.PickedOption({ value })
            )
          )
          .children(
            groups.map((group, index) =>
              DropdownMenuGroup(h)
                .key(group.label ?? String(index))
                .class(cn("block", index > 0 && "mt-1 border-t pt-1"))
                .children(
                  group.label !== undefined &&
                    DropdownMenuLabel(h).children(group.label),
                  group.options.map((option) =>
                    DropdownMenuRadioItem(h, option.label)
                      .key(option.value)
                      .attr("value", option.value)
                      // Re-picking sends no change, so ui-sdk closes it.
                      .attr("close-on-select", "")
                  )
                )
            )
          )
      )
    )
  }
})
