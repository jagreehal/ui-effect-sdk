// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { ToggleButtonOptions } from "@/registry/new-york/ui/toggle"
import { Toggle, ToggleButton } from "@/registry/new-york/ui/toggle"
import type { Html } from "effect/ui/html"
import { ToggleGroup as ToggleGroupElement } from "ui-effect-sdk/toggle"

const joined =
  "[&>ui-toggle:not(:first-child)>button]:rounded-s-none [&>ui-toggle:not(:first-child)>button]:border-s-0 [&>ui-toggle:not(:last-child)>button]:rounded-e-none"

/**
 * Toggles that share a list of values, one tab stop and the arrow keys. `joined` draws them as one control:
 * `ToggleGroup(h).attrs({ "aria-label": "Style", multiple: "" }).pipe(ToggleGroupElement.value(model.marks, (marks) => Message.ChoseMarks({ marks })))`.
 * Register its elements once: `import "@ui-sdk/web/toggle"`.
 */
export const ToggleGroup = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    readonly joined?: boolean | undefined
  } = {}
) =>
  ToggleGroupElement(h).class(
    cn(
      "flex w-fit items-center",
      options.joined === true ? joined : "gap-2",
      options.class
    )
  )

/** One toggle: `ToggleGroupItem(h, { value: "bold", variant: "outline" }).attr("aria-label", "Bold").children(Icon(h, BoldIcon))`. */
export const ToggleGroupItem = <Msg>(
  h: Html.H<Msg>,
  options: ToggleButtonOptions & { readonly value: string }
) =>
  ToggleButton(h, options).forward((button) =>
    Toggle(h).attr("value", options.value).children(button)
  )

/** The binding: `ToggleGroupElement.value` ties the group to the Model. */
export { ToggleGroupElement }
