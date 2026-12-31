// MIT License, Copyright (c) 2026 Shadcn Labs.
import { Icon } from "@/registry/new-york/lib/icon"
import { ChevronDownIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  NavigationMenu as NavigationMenuElement,
  NavigationMenuContent as NavigationMenuContentElement,
  NavigationMenuItem,
  NavigationMenuLink as NavigationMenuLinkElement,
  NavigationMenuList as NavigationMenuListElement,
  NavigationMenuTrigger as NavigationMenuTriggerElement,
  NavigationMenuViewport as NavigationMenuViewportElement
} from "ui-effect-sdk/navigation-menu"

/**
 * `NavigationMenuElement.value` binds the open panel to the Model. A
 * `NavigationMenuItem` holds a trigger and its panel, or a plain link; give
 * one with a panel a `value`.
 */
export { NavigationMenuElement, NavigationMenuItem }

interface ClassOption {
  readonly class?: string | undefined
}

/** The landmark. Name it with `aria-label`. Register its elements once: `import "@ui-sdk/web/navigation-menu"`. */
export const NavigationMenu = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  NavigationMenuElement(h).class(
    cn("relative flex w-fit max-w-full items-center", options.class)
  )

/** The row of items. */
export const NavigationMenuList = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  NavigationMenuListElement(h).class(
    cn("flex flex-wrap items-center", options.class)
  )

const topLevel =
  "hover:bg-muted focus-visible:ring-ring/50 data-open:bg-muted data-disabled:pointer-events-none data-disabled:opacity-50 inline-flex h-9 w-max items-center justify-center rounded-lg px-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3"

/** The button that opens its item's panel, with its chevron. */
export const NavigationMenuTrigger = <Msg>(
  h: Html.H<Msg>,
  ...children: ReadonlyArray<string>
) =>
  NavigationMenuTriggerElement(h)(
    h.button.class(cn("group/nav-trigger", topLevel)).attr("type", "button")
      .children(
        ...children,
        Icon(h, ChevronDownIcon, {
          class:
            "ms-1 size-3 transition-transform group-data-open/nav-trigger:rotate-180 motion-reduce:transition-none"
        })
      )
  )

/** An item's panel. Set its width on the list inside. */
export const NavigationMenuContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  NavigationMenuContentElement(h).class(
    cn(
      "absolute start-0 top-0 block w-max max-w-[calc(100vw-2rem)] p-1 outline-none transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none not-[:defined]:hidden [&[hidden]]:hidden",
      options.class
    )
  )

/** Holds the open panel, and takes its size and place. Put one last in the menu. */
export const NavigationMenuViewport = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  NavigationMenuViewportElement(h)
    .class(
      cn(
        "bg-popover text-popover-foreground ring-foreground/10 z-50 m-0 block h-(--viewport-height) w-(--viewport-width) overflow-hidden rounded-lg border-0 p-0 shadow-md ring-1 outline-none transition-[opacity,width,height] duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none not-[:defined]:hidden [&[hidden]]:hidden",
        options.class
      )
    )
    .attr("side-offset", "6")

/** A link in a panel: `NavigationMenuLink(h, h.a.attr("href", "/docs").children("Docs"))`. */
export const NavigationMenuLink = <Msg>(
  h: Html.H<Msg>,
  link: ReturnType<Html.H<Msg>["a"]["class"]>,
  options: ClassOption & {
    /** Drawn like a trigger, for a link in the row itself. */
    readonly topLevel?: boolean | undefined
    /** The page people are on. */
    readonly current?: boolean | undefined
  } = {}
) =>
  NavigationMenuLinkElement(h)
    .attr("current", options.current === true ? "" : undefined)
    .children(
      link.class(
        options.topLevel === true
          ? cn(topLevel, "aria-[current=page]:bg-muted/60", options.class)
          : cn(
            "hover:bg-muted focus-visible:ring-ring/50 aria-[current=page]:bg-muted/60 flex flex-col gap-1 rounded-md p-2 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-inset",
            options.class
          )
      )
    )
