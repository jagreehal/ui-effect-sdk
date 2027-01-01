// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

/**
 * One grey shape, sized by its class: `Skeleton(h, { class: "h-4 w-40" })`.
 * Screen readers skip it, so put `aria-busy` on the region that is loading.
 */
export const Skeleton = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  h.div
    .class(
      cn(
        "bg-muted animate-pulse rounded-md motion-reduce:animate-none",
        options.class
      )
    )
    .attr("aria-hidden", "true")
