// MIT License, Copyright (c) 2026 Shadcn Labs.
import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, MinusIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  Checkbox as CheckboxElement,
  CheckboxGroup as CheckboxGroupElement,
  CheckboxIndicator
} from "ui-effect-sdk/checkbox"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The box, with a tick while checked and a dash while indeterminate:
 * `Checkbox(h).attr("id", "terms").pipe(CheckboxElement.checked(model.terms, (checked) => Message.ToggledTerms({ checked })))`.
 * Name it with a `Label`, or wrap both in one.
 * Register its elements once: `import "@ui-sdk/web/checkbox"`.
 */
export const Checkbox = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  CheckboxElement(h)
    .class(
      cn(
        "group/checkbox border-input dark:bg-input/30 data-checked:bg-primary dark:data-checked:bg-primary data-checked:text-primary-foreground data-checked:border-primary data-indeterminate:bg-primary dark:data-indeterminate:bg-primary data-indeterminate:text-primary-foreground data-indeterminate:border-primary aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:ring-3 aria-invalid:ring-3 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        options.class
      )
    )
    .forward((box) =>
      box.children(
        CheckboxIndicator(h)
          .class(
            "grid place-content-center text-current not-[:defined]:hidden [&[hidden]]:hidden [&>svg]:size-3.5"
          )
          .children(
            Icon(h, CheckIcon, {
              class: "group-data-indeterminate/checkbox:hidden"
            }),
            Icon(h, MinusIcon, {
              class: "hidden group-data-indeterminate/checkbox:block"
            })
          )
      )
    )

/** Checkboxes that share one list of values: give each a `value`, and bind `CheckboxGroupElement.value`. */
export const CheckboxGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  CheckboxGroupElement(h).class(cn("grid w-full gap-3", options.class))

/** The bindings: `CheckboxElement.checked` and `CheckboxGroupElement.value`. */
export { CheckboxElement, CheckboxGroupElement }
