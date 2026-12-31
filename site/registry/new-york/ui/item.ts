// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/** A list of items: `ItemGroup(h).children(Item(h).attr("role", "listitem").children(...), ItemSeparator(h), ...)`. */
export const ItemGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "gap-4 has-data-[size=sm]:gap-2.5 has-data-[size=xs]:gap-2 group/item-group flex w-full flex-col",
        options.class
      )
    )
    .attrs({ role: "list", "data-slot": "item-group" })

/** A rule between items of an `ItemGroup`. */
export const ItemSeparator = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("bg-border my-2 h-px w-full shrink-0", options.class))
    .attrs({ role: "none", "data-slot": "item-separator" })

const itemVariantsByVariant = {
  default: "border-transparent",
  outline: "border-border",
  muted: "bg-muted/50 border-transparent"
} as const

const itemVariantsBySize = {
  default: "gap-2.5 px-3 py-2.5",
  sm: "gap-2.5 px-3 py-2.5",
  xs: "gap-2 px-2.5 py-2 in-data-[slot=dropdown-menu-content]:p-0"
} as const

export interface ItemVariants {
  readonly variant?: keyof typeof itemVariantsByVariant | undefined
  readonly size?: keyof typeof itemVariantsBySize | undefined
}

export const itemVariants = (options: ItemVariants = {}): string =>
  cn(
    "[a]:hover:bg-muted rounded-lg border text-sm group/item wrap-anywhere flex w-full flex-wrap items-center transition-colors duration-100 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [a]:transition-colors",
    itemVariantsByVariant[options.variant ?? "default"],
    itemVariantsBySize[options.size ?? "default"]
  )

/**
 * A row of media, content and actions:
 * `Item(h, { variant: "outline" }).children(ItemContent(h)(ItemTitle(h)("Basic item")), ItemActions(h)(...))`.
 * To make the whole row a link, use the classes on their own:
 * `h.a.class(itemVariants({ variant: "outline" })).attr("href", "/profile")`.
 */
export const Item = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & ItemVariants = {}
) =>
  h.div
    .class(
      cn(
        itemVariants({ variant: options.variant, size: options.size }),
        options.class
      )
    )
    .attrs({
      "data-slot": "item",
      "data-variant": options.variant ?? "default",
      "data-size": options.size ?? "default"
    })

const itemMediaVariantsByVariant = {
  default: "bg-transparent",
  icon: "[&_svg:not([class*='size-'])]:size-4",
  image:
    "size-10 overflow-hidden rounded-sm group-data-[size=sm]/item:size-8 group-data-[size=xs]/item:size-6 [&_img]:size-full [&_img]:object-cover"
} as const

export interface ItemMediaVariants {
  readonly variant?: keyof typeof itemMediaVariantsByVariant | undefined
}

export const itemMediaVariants = (options: ItemMediaVariants = {}): string =>
  cn(
    "gap-2 group-has-data-[slot=item-description]/item:translate-y-0.5 group-has-data-[slot=item-description]/item:self-start flex shrink-0 items-center justify-center [&_svg]:pointer-events-none",
    itemMediaVariantsByVariant[options.variant ?? "default"]
  )

/** An icon, avatar or image at the start: `ItemMedia(h, { variant: "icon" }).children(Icon(h, ShieldAlert))`. */
export const ItemMedia = <Msg>(
  h: Html.H<Msg>,
  options: ItemMediaVariants & ClassOption = {}
) =>
  h.div
    .class(cn(itemMediaVariants({ variant: options.variant }), options.class))
    .attrs({
      "data-slot": "item-media",
      "data-variant": options.variant ?? "default"
    })

/** The title and description: `ItemContent(h).children(ItemTitle(h), ItemDescription(h))`. */
export const ItemContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "gap-1 group-data-[size=xs]/item:gap-0 flex flex-1 flex-col [&+[data-slot=item-content]]:flex-none",
        options.class
      )
    )
    .attr("data-slot", "item-content")

/** The item's title: `ItemTitle(h).children("Basic Item")`. */
export const ItemTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "gap-2 text-sm leading-snug font-medium underline-offset-4 line-clamp-1 flex w-fit items-center",
        options.class
      )
    )
    .attr("data-slot", "item-title")

/** Muted text, clamped to two lines: `ItemDescription(h).children("...")`. */
export const ItemDescription = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.p
    .class(
      cn(
        "text-muted-foreground text-left text-sm leading-normal group-data-[size=xs]/item:text-xs line-clamp-2 font-normal [&>a]:underline [&>a]:underline-offset-4 [@media(hover:hover)]:[&>a:hover]:text-primary",
        options.class
      )
    )
    .attr("data-slot", "item-description")

/** Buttons at the end: `ItemActions(h).children(Button(h, { variant: "outline", size: "sm" }).children("Action"))`. */
export const ItemActions = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("gap-2 flex items-center", options.class)).attr(
    "data-slot",
    "item-actions"
  )

/** A full-width row above the content. */
export const ItemHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn("gap-2 flex basis-full items-center justify-between", options.class)
    )
    .attr("data-slot", "item-header")

/** A full-width row below the content. */
export const ItemFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn("gap-2 flex basis-full items-center justify-between", options.class)
    )
    .attr("data-slot", "item-footer")
