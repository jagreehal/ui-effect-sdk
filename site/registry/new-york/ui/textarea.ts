// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import { Textarea } from "ui-effect-sdk/textarea"

/**
 * The Model owns the text:
 * `Textarea.text(h, { input: TextareaControl(h).attr("id", "bio"), value: model.bio, onChange: (bio) => Message.TypedBio({ bio }) })`.
 * Register its element once: `import "@ui-sdk/web/textarea"`.
 */
export { Textarea }

/** The textarea's classes, for a native control another binding takes. */
export const textareaClass =
  "dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 rounded-lg border bg-transparent px-2.5 text-base transition-colors focus-visible:ring-3 aria-invalid:ring-3 md:text-sm w-full min-w-0 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 flex field-sizing-content min-h-16 py-2"

/** The styled native `<textarea>`. It grows with its text where the browser can. */
export const TextareaControl = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  h.textarea.class(cn(textareaClass, options.class)).attr(
    "data-slot",
    "textarea"
  )
