import type { IconData } from "@/registry/new-york/lib/icon"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import { Tabs, TabsList, TabsPanel, TabsTab } from "ui-effect-sdk/tabs"

/**
 * A screen with its sections' tabs along the bottom. `Tabs.value` binds the open one:
 * `BottomNavigation(h).pipe(Tabs.value(model.section, ...)).children(BottomNavigationPanel(h).attr("value", "home")..., BottomNavigationList(h).children(...))`.
 * Register its elements once: `import "@ui-sdk/web/tabs"`.
 */
export const BottomNavigation = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => Tabs(h).class(cn("flex flex-col", options.class))

export { Tabs }

interface ClassOption {
  readonly class?: string | undefined
}

/** The bar, clear of a phone's home indicator. To pin it to the screen, add `fixed inset-x-0 bottom-0`. */
export const BottomNavigationList = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  TabsList(h).class(
    cn(
      "bg-background grid shrink-0 auto-cols-fr grid-flow-col border-t pb-[env(safe-area-inset-bottom)]",
      options.class
    )
  ).attr("aria-label", "Main")

/** One section's tab: an icon over a short label, with a count when `badge` isn't zero. */
export const BottomNavigationItem = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly value: string
    readonly label: string
    readonly icon: IconData
    readonly badge?: number | undefined
    readonly disabled?: boolean | undefined
  }
) => {
  const { badge = 0, icon, label, value } = options

  return TabsTab(h)
    .key(value)
    .attrs({ value, disabled: options.disabled === true ? "" : undefined })
    .children(
      h.button
        .class(
          "text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 data-selected:text-foreground flex w-full min-w-0 cursor-pointer flex-col items-center gap-1 px-1 py-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset data-disabled:cursor-default data-disabled:opacity-50"
        )
        .attrs({
          type: "button",
          "aria-label": badge === 0 ? label : `${label}, ${badge} unread`
        })
        .children(
          h.span.class("relative").children(
            Icon(h, icon, { class: "size-5" }),
            badge > 0 &&
              h.span.class(
                "absolute -end-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[0.625rem] leading-none text-white tabular-nums"
              ).children(String(badge))
          ),
          h.span.class("max-w-full truncate").children(label)
        )
    )
}

/** One section's screen: `BottomNavigationPanel(h).attr("value", "home").children(...)`. */
export const BottomNavigationPanel = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  TabsPanel(h).class(
    cn(
      "focus-visible:ring-ring/50 block min-h-0 flex-1 overflow-y-auto outline-none focus-visible:ring-3 focus-visible:ring-inset [ui-tabs-panel:not(:defined)~&]:hidden [&[hidden]]:hidden",
      options.class
    )
  )
