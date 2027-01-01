import { Icon } from "@/registry/new-york/lib/icon"
import { MinusIcon, PlusIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  NumberInput,
  NumberInputControl as NumberInputControlElement,
  NumberInputDecrement as NumberInputDecrementElement,
  NumberInputGroup as NumberInputGroupElement,
  NumberInputIncrement as NumberInputIncrementElement
} from "ui-effect-sdk/number-input"

/**
 * The root. `NumberInput.value` binds a number, or `null` while it's empty:
 * `NumberInput(h).attrs({ min: "1", max: "10" }).pipe(NumberInput.value(model.count, (count) => Message.ChangedCount({ count })))`.
 * Register its elements once: `import "@ui-sdk/web/number-input"`.
 */
export { NumberInput }

interface ClassOption {
  readonly class?: string | undefined
}

/** The box around the buttons and the field: `NumberInputGroup(h).children(NumberInputDecrement(h), NumberInputControl(h), NumberInputIncrement(h))`. */
export const NumberInputGroup = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  NumberInputGroupElement(h).class(
    cn(
      "border-input dark:bg-input/30 has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40 flex h-8 w-full min-w-0 items-stretch overflow-hidden rounded-lg border transition-colors has-aria-invalid:ring-3 has-[input:focus-visible]:ring-3 data-disabled:opacity-50",
      options.class
    )
  )

/** The field. Name it with an `aria-label`, or a `FieldLabel` around the root. */
export const NumberInputControl = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.input
    .class(
      cn(
        "min-w-0 flex-1 bg-transparent px-1 text-center text-base tabular-nums outline-none disabled:cursor-not-allowed md:text-sm",
        options.class
      )
    )
    .forward((input) => NumberInputControlElement(h)(input))

const stepClass =
  "hover:bg-muted flex w-8 shrink-0 items-center justify-center transition-colors outline-none select-none disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4"

/** Steps the number down, and keeps going while held. */
export const NumberInputDecrement = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.button.class(cn(stepClass, options.class))
    .attrs({ type: "button", "aria-label": "Decrease" })
    .forward((button) =>
      NumberInputDecrementElement(h)(button.children(Icon(h, MinusIcon)))
    )

/** Steps the number up, and keeps going while held. */
export const NumberInputIncrement = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.button.class(cn(stepClass, options.class))
    .attrs({ type: "button", "aria-label": "Increase" })
    .forward((button) =>
      NumberInputIncrementElement(h)(button.children(Icon(h, PlusIcon)))
    )
