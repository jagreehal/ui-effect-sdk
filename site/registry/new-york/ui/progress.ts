// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  Progress as ProgressElement,
  ProgressIndicator,
  ProgressLabel as ProgressLabelElement,
  ProgressTrack as ProgressTrackElement,
  ProgressValue as ProgressValueElement
} from "ui-effect-sdk/progress"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The bar and what is written above it:
 * `Progress(h, { value: 40 }).children(ProgressLabel(h).children("Upload"), ProgressValue(h), ProgressTrack(h))`.
 * `null` means nobody knows how far it is. Without a label, name it with `aria-label`.
 * Register its elements once: `import "@ui-sdk/web/progress"`.
 */
export const Progress = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly value: number | null }
) =>
  ProgressElement(h)
    .class(
      cn(
        "flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-2",
        options.class
      )
    )
    .attr("value", options.value === null ? undefined : String(options.value))

/** What is under way. It names the bar for screen readers. */
export const ProgressLabel = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => ProgressLabelElement(h).class(cn("text-sm font-medium", options.class))

/** The value as a percentage. */
export const ProgressValue = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  ProgressValueElement(h).class(
    cn("text-muted-foreground ms-auto text-sm tabular-nums", options.class)
  )

/** The groove and the part that fills it. */
export const ProgressTrack = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  ProgressTrackElement(h)
    .class(
      cn(
        "bg-muted relative block h-1 w-full overflow-hidden rounded-full",
        options.class
      )
    )
    .children(
      ProgressIndicator(h).class(
        "bg-primary block h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none data-indeterminate:absolute data-indeterminate:w-2/5 data-indeterminate:animate-[progress-sweep_1.4s_ease-in-out_infinite] motion-reduce:data-indeterminate:inset-x-0 motion-reduce:data-indeterminate:w-full motion-reduce:data-indeterminate:animate-none motion-reduce:data-indeterminate:opacity-40"
      )
    )
