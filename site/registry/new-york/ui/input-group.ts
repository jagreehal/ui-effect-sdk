// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { ButtonOptions } from "@/registry/new-york/ui/button"
import { Button } from "@/registry/new-york/ui/button"
import type { Html } from "effect/ui/html"
import { InputGroup as InputGroupElement } from "ui-effect-sdk/input"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * One border around a control and what sits beside it. Pressing its text or
 * icons focuses the control. The control is `InputGroupControl`, in `Input.text`.
 * Register its elements once: `import "@ui-sdk/web/input"`.
 */
export const InputGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  InputGroupElement(h).class(
    cn(
      "group/input-group border-input dark:bg-input/30 has-[:is(input,textarea):focus-visible]:border-ring has-[:is(input,textarea):focus-visible]:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:ring-destructive/20 relative flex min-h-8 w-full min-w-0 flex-wrap items-center rounded-lg border transition-colors has-aria-invalid:ring-3 has-[:is(input,textarea):disabled]:opacity-50 has-[:is(input,textarea):focus-visible]:ring-3 *:[ui-input,ui-textarea]:min-w-0 *:[ui-input,ui-textarea]:flex-1 *:[ui-input]:block *:[ui-textarea]:block *:[ui-textarea]:basis-full",
      options.class
    )
  )

/** Classes for the control inside: `InputControl(h, { class: inputGroupControlClass })`. */
export const inputGroupControlClass =
  "rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent disabled:bg-transparent dark:disabled:bg-transparent resize-none"

const aligns = {
  "inline-start": "order-first ps-2",
  "inline-end": "order-last pe-2",
  "block-start": "order-first w-full px-2.5 pt-2",
  "block-end": "order-last w-full px-2.5 pb-2"
} as const

/** Text, icons or buttons beside the control, or in a row above or below it. */
export const InputGroupAddon = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly align?: keyof typeof aligns | undefined } =
    {}
) =>
  h.div.class(
    cn(
      "text-muted-foreground flex items-center gap-1.5 text-sm font-medium select-none [&_svg:not([class*='size-'])]:size-4",
      aligns[options.align ?? "inline-start"],
      options.class
    )
  )

/** A small button for an addon, `ghost` unless `variant` says otherwise. */
export const InputGroupButton = <Msg>(
  h: Html.H<Msg>,
  options: ButtonOptions = {}
) =>
  Button(h, {
    ...options,
    variant: options.variant ?? "ghost",
    size: options.size ?? "icon-xs"
  })
