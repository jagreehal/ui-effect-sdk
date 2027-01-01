// MIT License, Copyright (c) 2026 Shadcn Labs.
import { Icon } from "@/registry/new-york/lib/icon"
import { Loader2Icon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

/**
 * A turning ring, announced as "Loading": `Spinner(h, { class: "size-6" })`.
 * Beside text that already says it, hide it: `Spinner(h).attrs({ role: undefined, "aria-label": undefined, "aria-hidden": "true" })`.
 */
export const Spinner = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  Icon(h, Loader2Icon, {
    class: cn("size-4 animate-spin motion-reduce:animate-none", options.class)
  }).attrs({
    "data-slot": "spinner",
    role: "status",
    "aria-label": "Loading",
    "aria-hidden": undefined
  })
