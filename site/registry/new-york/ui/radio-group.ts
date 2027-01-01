// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  Radio,
  RadioGroup as RadioGroupElement,
  RadioIndicator
} from "ui-effect-sdk/radio"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The group, a column of radios:
 * `RadioGroup(h).attr("aria-label", "Plan").pipe(RadioGroupElement.value(model.plan, (plan) => Message.ChosePlan({ plan })))`.
 * Register its elements once: `import "@ui-sdk/web/radio"`.
 */
export const RadioGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  RadioGroupElement(h).class(cn("grid w-full gap-2", options.class))

/** One radio. Wrap it and its text in a `Label` or a `FieldCard`: `RadioGroupItem(h).attr("value", "team")`. */
export const RadioGroupItem = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  Radio(h)
    .class(
      cn(
        "border-input dark:bg-input/30 data-checked:bg-primary dark:data-checked:bg-primary data-checked:border-primary aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 peer relative flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:ring-3 aria-invalid:ring-3 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        options.class
      )
    )
    .forward((radio) =>
      radio.children(
        RadioIndicator(h).class(
          "bg-primary-foreground block size-2 rounded-full not-[:defined]:hidden [&[hidden]]:hidden"
        )
      )
    )

/** The binding: `RadioGroupElement.value` ties the group to the Model. */
export { RadioGroupElement }
