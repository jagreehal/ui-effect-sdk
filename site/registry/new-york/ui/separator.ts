import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import { Separator as SeparatorElement } from "ui-effect-sdk/separator"

/** A one-pixel rule: `Separator(h, { orientation: "vertical" })`. Decorative unless `decorative: false`. */
export const Separator = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    readonly orientation?: "horizontal" | "vertical" | undefined
    readonly decorative?: boolean | undefined
  } = {}
) =>
  SeparatorElement(h)
    .class(
      cn(
        "bg-border block shrink-0",
        options.orientation === "vertical"
          ? "w-px self-stretch"
          : "h-px w-full",
        options.class
      )
    )
    .attrs({
      orientation: options.orientation ?? "horizontal",
      decorative: options.decorative === false ? undefined : ""
    })
