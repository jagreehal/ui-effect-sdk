// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import { Input } from "ui-effect-sdk/input"

/**
 * The Model owns the text:
 * `Input.text(h, { input: InputControl(h).attr("id", "email"), value: model.email, onChange: (email) => Message.TypedEmail({ email }) })`.
 * Register its element once: `import "@ui-sdk/web/input"`.
 */
export { Input }

/** The input's classes, for a native control another binding takes. */
export const inputClass =
  "dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 rounded-lg border bg-transparent px-2.5 text-base transition-colors focus-visible:ring-3 aria-invalid:ring-3 md:text-sm w-full min-w-0 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 h-8 py-1 file:h-6 file:text-sm file:font-medium file:inline-flex file:border-0 file:bg-transparent file:text-foreground"

/** The styled native `<input>`. */
export const InputControl = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) => h.input.class(cn(inputClass, options.class)).attr("data-slot", "input")
