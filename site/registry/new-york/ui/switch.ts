// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import { Switch as SwitchElement, SwitchThumb } from "ui-effect-sdk/switch"

const sizes = {
  default:
    "h-[18.4px] w-8 [&>ui-switch-thumb]:size-4 [&>ui-switch-thumb]:data-checked:translate-x-[14px] rtl:[&>ui-switch-thumb]:data-checked:-translate-x-[14px]",
  sm:
    "h-3.5 w-6 [&>ui-switch-thumb]:size-3 [&>ui-switch-thumb]:data-checked:translate-x-[10px] rtl:[&>ui-switch-thumb]:data-checked:-translate-x-[10px]"
} as const

/**
 * The switch, with its thumb:
 * `Switch(h).attr("id", "alerts").pipe(SwitchElement.checked(model.alerts, (checked) => Message.ToggledAlerts({ checked })))`.
 * Name it with a `Label`, or wrap both in one.
 * Register its elements once: `import "@ui-sdk/web/switch"`.
 */
export const Switch = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    readonly size?: keyof typeof sizes | undefined
  } = {}
) =>
  SwitchElement(h)
    .class(
      cn(
        "data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive peer relative inline-flex shrink-0 items-center rounded-full border border-transparent transition-colors outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:ring-3 aria-invalid:ring-3 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        sizes[options.size ?? "default"],
        options.class
      )
    )
    .forward((track) =>
      track.children(
        SwitchThumb(h).class(
          "bg-background dark:data-unchecked:bg-foreground dark:data-checked:bg-primary-foreground pointer-events-none block rounded-full transition-transform motion-reduce:transition-none"
        )
      )
    )

/** The binding: `SwitchElement.checked` ties it to the Model. */
export { SwitchElement }
