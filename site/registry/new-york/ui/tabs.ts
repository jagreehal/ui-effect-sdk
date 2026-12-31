// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import {
  Tabs as TabsElement,
  TabsList as TabsListElement,
  TabsPanel,
  TabsTab
} from "ui-effect-sdk/tabs"

/** Binds the open tab to the Model: `Tabs(h).pipe(TabsElement.value(model.tab, (tab) => Message.ChoseTab({ tab })))`. */
export { TabsElement }

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The root. `.attr("orientation", "vertical")` puts the list down the side.
 * Register its elements once: `import "@ui-sdk/web/tabs"`.
 */
export const Tabs = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  TabsElement(h).class(
    cn(
      "flex w-full min-w-0 flex-col gap-2 data-[orientation=vertical]:flex-row",
      options.class
    )
  )

const lists = {
  default: "bg-muted rounded-lg p-[3px]",
  line: "gap-1"
} as const

/** The row of tabs: a muted pill, or underlined with `variant: "line"`. Name it with `aria-label`. */
export const TabsList = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly variant?: keyof typeof lists | undefined } =
    {}
) =>
  TabsListElement(h)
    .class(
      cn(
        "group/tabs-list text-muted-foreground flex w-fit max-w-full shrink-0 items-center overflow-x-auto [scrollbar-width:none] data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        lists[options.variant ?? "default"],
        options.class
      )
    )
    .attr("data-variant", options.variant ?? "default")

/** One tab: `TabsTrigger(h, { value: "team" }, Icon(h, UsersIcon), "Team")`. `disabled` keeps it focusable but shut. */
export const TabsTrigger = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly value: string
    readonly disabled?: boolean | undefined
  },
  ...children: View.Children<Msg, never>
) =>
  TabsTab(h)
    .attrs({
      value: options.value,
      disabled: options.disabled === true ? "" : undefined
    })
    .children(
      h.button
        .class(
          cn(
            "text-foreground/60 hover:text-foreground dark:text-muted-foreground dark:hover:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 relative inline-flex h-[26px] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 text-sm font-medium whitespace-nowrap touch-manipulation transition-[color,background-color,border-color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-inset motion-reduce:transition-none data-[orientation=vertical]:justify-start [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
            "data-selected:text-foreground dark:data-selected:text-foreground",
            "group-data-[variant=default]/tabs-list:data-selected:bg-background group-data-[variant=default]/tabs-list:data-selected:shadow-sm dark:group-data-[variant=default]/tabs-list:data-selected:border-input dark:group-data-[variant=default]/tabs-list:data-selected:bg-input/30",
            "after:bg-foreground after:absolute after:inset-x-0 after:bottom-0 after:hidden after:h-0.5 data-[orientation=vertical]:after:inset-x-auto data-[orientation=vertical]:after:inset-y-0 data-[orientation=vertical]:after:start-0 data-[orientation=vertical]:after:h-auto data-[orientation=vertical]:after:w-0.5 group-data-[variant=line]/tabs-list:rounded-none group-data-[variant=line]/tabs-list:data-selected:after:block",
            options.class
          )
        )
        .attr("type", "button")
        .children(...children)
    )

/** What a tab shows: `TabsContent(h, { value: "team" }).children(...)`. */
export const TabsContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly value: string }
) =>
  TabsPanel(h).attr("value", options.value).class(
    cn(
      "focus-visible:ring-ring/50 block min-w-0 flex-1 rounded-xl text-sm outline-none focus-visible:ring-3 [ui-tabs-panel:not(:defined)~&]:hidden [&[hidden]]:hidden",
      options.class
    )
  )
