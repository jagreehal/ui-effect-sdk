import type { IconData } from "@/registry/new-york/lib/icon"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/registry/new-york/ui/tooltip"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/** Something an agent made, beside the chat: `Artifact(h).children(ArtifactHeader(h).children(...), ArtifactContent(h).children(...))`. */
export const Artifact = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.section.class(
    cn(
      "bg-card text-card-foreground flex w-full min-w-0 flex-col overflow-hidden rounded-xl border text-sm shadow-sm wrap-anywhere",
      options.class
    )
  )

/** The title at the start, and `ArtifactActions` at the end. */
export const ArtifactHeader = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.header.class(
    cn(
      "bg-muted/50 flex items-center justify-between gap-3 border-b px-4 py-3",
      options.class
    )
  )

export const ArtifactTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.h3.class(cn("truncate font-medium", options.class))

export const ArtifactDescription = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => h.p.class(cn("text-muted-foreground truncate", options.class))

export const ArtifactActions = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => h.div.class(cn("flex shrink-0 items-center", options.class))

/**
 * An icon button, named and explained by `label`:
 * `ArtifactAction(h, { label: "Copy", icon: CopyIcon, onClick: Message.ClickedCopy() })`.
 * Register its elements once: `import "@ui-sdk/web/tooltip"`.
 */
export const ArtifactAction = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly label: string
    readonly icon: IconData
    readonly onClick: Msg
    readonly disabled?: boolean | undefined
  }
) =>
  Tooltip(h).attr("type", "label").children(
    TooltipTrigger(h)(
      Button(h, {
        variant: "ghost",
        size: "icon",
        class: "text-muted-foreground"
      })
        .attr("aria-label", options.label)
        .disabled(options.disabled === true)
        .on("click", options.onClick)
        .children(Icon(h, options.icon))
    ),
    TooltipContent(h).children(options.label)
  )

export const ArtifactContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => h.div.class(cn("min-h-0 min-w-0 flex-1 overflow-auto", options.class))
