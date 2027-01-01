import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  Popover,
  PopoverArrow,
  PopoverClose,
  PopoverContent as PopoverContentElement,
  PopoverDescription as PopoverDescriptionElement,
  PopoverTitle as PopoverTitleElement,
  PopoverTrigger
} from "ui-effect-sdk/popover"

/** `Popover.open` binds it to the Model. Register its elements once: `import "@ui-sdk/web/popover"`. */
export { Popover, PopoverArrow, PopoverClose, PopoverTrigger }

interface ClassOption {
  readonly class?: string | undefined
}

/** The panel, below its trigger. Place it with ui-sdk's `side` and `align` attributes. */
export const PopoverContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  PopoverContentElement(h).class(
    cn(
      "bg-popover text-popover-foreground ring-foreground/10 z-50 rounded-lg shadow-md ring-1 outline-none origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none flex w-72 flex-col gap-2.5 p-2.5 text-sm not-[:defined]:hidden [&[hidden]]:hidden",
      options.class
    )
  )

/** Names the panel for screen readers. */
export const PopoverTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  PopoverTitleElement(h).class(cn("block font-medium", options.class))

export const PopoverDescription = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  PopoverDescriptionElement(h).class(
    cn("text-muted-foreground block", options.class)
  )
