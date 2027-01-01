import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { Marker, MarkerContent } from "@/registry/new-york/ui/marker"
import type { Html } from "effect/ui/html"

/**
 * A labeled rule after an agent's turn, with a button that takes the chat
 * back to it. Leave `onRestore` out on the last turn, where there is nothing
 * to undo: `Checkpoint(h, { label: "Tests added", onRestore: Message.Restored({ id }) })`.
 */
export const Checkpoint = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly label: string
    readonly onRestore?: Msg | undefined
    readonly class?: string | undefined
  }
) =>
  Marker(h, {
    variant: "separator",
    class: cn("min-h-6", options.class)
  }).children(
    MarkerContent(h).children(options.label),
    options.onRestore !== undefined &&
      Button(h, { variant: "outline", size: "xs", class: "text-foreground" })
        .attr("aria-label", `Restore to ${options.label}`)
        .on("click", options.onRestore)
        .children("Restore")
  )
