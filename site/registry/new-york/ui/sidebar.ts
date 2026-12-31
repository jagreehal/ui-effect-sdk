import { closeOnEscape } from "@/registry/new-york/lib/close-on-escape"
import type { IconData } from "@/registry/new-york/lib/icon"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  ChevronRightIcon,
  PanelLeftIcon,
  XIcon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button, buttonClass } from "@/registry/new-york/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/registry/new-york/ui/tooltip"
import { Effect, Queue, Schema, Stream } from "effect"
import type { Component, View } from "effect/ui"
import { Mount, UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"

const SidebarMessage = UiSchema.TaggedEnum({
  ChangedScreen: { phone: Schema.Boolean },
  PressedToggle: {},
  LeftSheet: {}
})

/** What the sidebar asks for. The parent's `update` decides. */
export const SidebarEvents = UiSchema.TaggedEnum({
  /** Fold it to icons, or open it. */
  ToggledSidebar: { open: Schema.Boolean },
  /** On a phone: slide the sheet in or out. */
  ToggledSheet: { open: Schema.Boolean }
})

// Takes focus while the sheet is open, and gives it back when it goes. Escape
// is heard after whatever is in the sheet, so a menu there keeps its own.
const BorrowFocus = Mount.makeStream(
  "BorrowFocus",
  {},
  (node: HTMLElement) =>
    Stream.callback<ReturnType<typeof SidebarMessage.LeftSheet>>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const before = node.ownerDocument.activeElement

          const listening = new AbortController()

          node.ownerDocument.addEventListener("keydown", (event) => {
            closeOnEscape(
              event,
              () => Queue.offerUnsafe(queue, SidebarMessage.LeftSheet())
            )
          }, { signal: listening.signal })

          node.focus({ preventScroll: true })

          return { before, listening }
        }),
        ({ before, listening }) =>
          Effect.sync(() => {
            listening.abort()

            if (before instanceof HTMLElement) {
              // The page behind the sheet is still inert in this frame.
              requestAnimationFrame(() => before.focus({ preventScroll: true }))
            }
          })
      )
    )
)

/**
 * The behaviour: Ctrl or Cmd + B, the button, and the switch to a sheet
 * below 768 pixels. Your Model holds `open` and `sheet`; draw the parts
 * below in its `view`:
 *
 * `Sidebar(h, { props: { open: model.open, sheet: model.sheet }, onEmit: { ToggledSidebar: ..., ToggledSheet: ... }, view: (sidebar) => SidebarFrame(h, sidebar).children(SidebarPanel(h, sidebar, { label: "Main", children: [...] }), SidebarMain(h, sidebar).children(SidebarTrigger(h, sidebar), ...)) })`
 */
export const Sidebar = Html.component({
  name: "Sidebar",
  props: Schema.Struct({ open: Schema.Boolean, sheet: Schema.Boolean }),
  model: Schema.Struct({ phone: Schema.Boolean }),
  message: SidebarMessage,
  events: SidebarEvents
}).make({
  init: () => ({ phone: false }),
  update: {
    ChangedScreen: ($, { phone }) => $.evolve({ phone: () => phone }),
    PressedToggle: ($) =>
      $.emit(
        $.model.phone
          ? SidebarEvents.ToggledSheet({ open: !$.props.sheet })
          : SidebarEvents.ToggledSidebar({ open: !$.props.open })
      ),
    LeftSheet: ($) => $.emit(SidebarEvents.ToggledSheet({ open: false }))
  },
  subscriptions: () => [
    HtmlSubscription.onMediaQuery(
      "(max-width: 767px)",
      (phone) => SidebarMessage.ChangedScreen({ phone })
    ),
    HtmlSubscription.shortcuts([
      {
        key: "b",
        mod: true,
        whileTyping: true,
        message: SidebarMessage.PressedToggle()
      }
    ])
  ],
  parts: (p, model) => {
    const sheet = model.phone && p.props.sheet
    const id = p.id("panel")

    return {
      /** Folded to icons. */
      folded: !model.phone && !p.props.open,
      /** The sheet is over the page. */
      sheet,
      frame: p.part("div", (b) =>
        b.attrs({
          "data-state": p.props.open ? "open" : "folded",
          "data-sheet": sheet ? "open" : "closed"
        })),
      panel: p.part("aside", (b) =>
        b
          .attrs({
            id,
            role: sheet ? "dialog" : undefined,
            "aria-modal": sheet ? "true" : undefined,
            inert: model.phone && !sheet ? "" : undefined
          })),
      trigger: p.part("button", (b) =>
        b
          .attrs({
            "aria-controls": id,
            "aria-expanded": (model.phone ? sheet : p.props.open)
              ? "true"
              : "false"
          })
          .on("click", SidebarMessage.PressedToggle())),
      close: p.part(
        "button",
        (b) => b.on("click", SidebarMessage.LeftSheet()).onMount(BorrowFocus())
      ),
      backdrop: p.part("div", (b) => b.on("click", SidebarMessage.LeftSheet())),
      main: p.part("div", (b) => b.attr("inert", sheet ? "" : undefined))
    }
  }
})

export type SidebarParts = Component.Headless.Parts<typeof Sidebar>

interface ClassOption {
  readonly class?: string | undefined
}

/** The box around the sidebar and the page. For a whole app, give it `class: "h-dvh"`. */
export const SidebarFrame = <Msg>(
  h: Html.H<Msg>,
  sidebar: SidebarParts,
  options: ClassOption = {}
) =>
  sidebar.frame(
    h.div.class(
      cn(
        "group/sidebar relative isolate flex w-full overflow-hidden",
        options.class
      )
    )
  )

/** The sidebar itself: a `SidebarHeader`, a `SidebarContent` and a `SidebarFooter`. */
export const SidebarPanel = <Msg>(
  h: Html.H<Msg>,
  sidebar: SidebarParts,
  options: ClassOption & {
    readonly label: string
    readonly children: View.Children<Msg, never>
  }
) =>
  h.div.class("contents").children(
    sidebar.sheet &&
      sidebar.backdrop(h.div.key("backdrop")).class(
        "absolute inset-0 z-10 bg-black/50 md:hidden"
      ),
    sidebar
      .panel(h.aside.key("panel"))
      .attr("aria-label", options.label)
      .class(
        cn(
          "bg-card text-card-foreground flex shrink-0 flex-col overflow-hidden border-e text-sm motion-reduce:transition-none",
          "max-md:invisible max-md:absolute max-md:inset-y-0 max-md:start-0 max-md:z-20 max-md:w-64 max-md:max-w-[85%] max-md:-translate-x-full max-md:shadow-lg max-md:transition-[translate,visibility] max-md:duration-200 max-md:group-data-[sheet=open]/sidebar:visible max-md:group-data-[sheet=open]/sidebar:transition-[translate] max-md:group-data-[sheet=open]/sidebar:translate-x-0 max-md:rtl:translate-x-full",
          "md:w-60 md:transition-[width] md:duration-200 md:group-data-[state=folded]/sidebar:w-[calc(3rem+1px)]",
          // The variants above outrank a plain `motion-reduce:`.
          "motion-reduce:max-md:transition-none motion-reduce:md:transition-none motion-reduce:max-md:group-data-[sheet=open]/sidebar:transition-none",
          options.class
        )
      )
      .children(
        sidebar.sheet &&
          sidebar.close(
            Button(h, {
              variant: "ghost",
              size: "icon-sm",
              class: "absolute end-2 top-3 z-10"
            }).key("close").attr("aria-label", "Close sidebar")
          ).children(Icon(h, XIcon)),
        ...options.children
      )
  )

/** The page beside the sidebar. */
export const SidebarMain = <Msg>(
  h: Html.H<Msg>,
  sidebar: SidebarParts,
  options: ClassOption = {}
) =>
  sidebar.main(
    h.div.class(cn("flex min-w-0 flex-1 flex-col", options.class))
  )

/** The button that folds and opens it, for the page's header. */
export const SidebarTrigger = <Msg>(
  h: Html.H<Msg>,
  sidebar: SidebarParts,
  options: ClassOption = {}
) =>
  sidebar.trigger(
    h.button
      .class(buttonClass({
        variant: "ghost",
        size: "icon-sm",
        class: cn("aria-expanded:not-hover:bg-transparent", options.class)
      }))
      .attrs({ type: "button", "aria-label": "Toggle sidebar" })
  ).children(Icon(h, PanelLeftIcon, { class: "rtl:rotate-180" }))

export const SidebarHeader = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => h.div.class(cn("flex flex-col p-2", options.class))

/** The part that scrolls. Name it: it is the `<nav>`. */
export const SidebarContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly label: string }
) =>
  h.nav
    .class(
      cn(
        "flex min-h-0 flex-1 flex-col gap-2 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none]",
        options.class
      )
    )
    .attr("aria-label", options.label)

export const SidebarFooter = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => h.div.class(cn("flex flex-col p-2", options.class))

/** A titled list of rows. The title goes when the sidebar is folded. */
export const SidebarGroup = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly title: string }
) =>
  h.ul.class("flex flex-col gap-0.5").forward((rows) =>
    h.div.class(cn("p-2", options.class)).children(
      h.p.class(
        "text-muted-foreground flex h-8 items-center px-2 text-xs font-medium whitespace-nowrap transition-[margin,opacity] duration-200 motion-reduce:transition-none md:group-data-[state=folded]/sidebar:-mt-8 md:group-data-[state=folded]/sidebar:opacity-0"
      ).children(options.title),
      rows
    )
  )

/**
 * The look of a row, for a link, a button or a menu's trigger. Folded, it
 * shows only what comes first, so put the icon there. `size: "lg"` fits two
 * lines beside a picture.
 */
export const sidebarRowClass = (
  options: ClassOption & { readonly size?: "default" | "lg" | undefined } = {}
): string =>
  cn(
    "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring aria-expanded:data-[slot=menu-trigger]:bg-sidebar-accent aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-sidebar-accent-foreground flex w-full items-center gap-2 overflow-hidden rounded-md text-start whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-inset aria-[current=page]:font-medium [&>svg]:size-4 [&>svg]:shrink-0",
    options.size === "lg"
      ? "h-12 p-2 transition-[padding] duration-200 motion-reduce:transition-none md:group-data-[state=folded]/sidebar:p-0"
      : "h-8 p-2",
    options.class
  )

/** Names a row beside the folded sidebar, where only its icon shows. */
export const SidebarTooltip = <Msg>(
  h: Html.H<Msg>,
  sidebar: SidebarParts,
  options: { readonly label: string; readonly row: View.Content<Msg> }
) =>
  Tooltip(h).attrs({
    disabled: sidebar.folded ? undefined : "",
    delay: "100"
  }).children(
    TooltipTrigger(h)(options.row),
    TooltipContent(h).attr("side", "inline-end").children(options.label)
  )

/** A page of its own: `SidebarLink(h, sidebar, { icon: InboxIcon, label: "Inbox", current: true, link: h.a.attr("href", "/inbox") })`. */
export const SidebarLink = <Msg>(
  h: Html.H<Msg>,
  sidebar: SidebarParts,
  options: {
    readonly icon: IconData
    readonly label: string
    readonly current: boolean
    readonly link: ReturnType<Html.H<Msg>["a"]["class"]>
  }
) =>
  h.li.children(
    SidebarTooltip(h, sidebar, {
      label: options.label,
      row: options.link
        .class(sidebarRowClass())
        .attr("aria-current", options.current ? "page" : undefined)
        .children(
          Icon(h, options.icon),
          h.span.class("truncate").children(options.label)
        )
    })
  )

/**
 * A row that opens the `SidebarSubLink`s under it. Its button carries the
 * Message: folded, there is no room for them, so `update` should open the
 * sidebar too.
 */
export const SidebarSection = <Msg>(
  h: Html.H<Msg>,
  sidebar: SidebarParts,
  options: {
    readonly icon: IconData
    readonly label: string
    readonly open: boolean
    readonly id: string
    readonly onToggle: Msg
  }
) => {
  const open = options.open && !sidebar.folded

  return h.ul
    .attr("id", options.id)
    .class("ms-4 flex flex-col gap-0.5 border-s py-0.5 ps-2")
    .forward((pages) =>
      h.li.children(
        SidebarTooltip(h, sidebar, {
          label: options.label,
          row: h.button
            .class(cn("group/section", sidebarRowClass()))
            .attrs({
              type: "button",
              "aria-expanded": open ? "true" : "false",
              "aria-controls": open ? options.id : undefined
            })
            .on("click", options.onToggle)
            .children(
              Icon(h, options.icon),
              h.span.class("truncate").children(options.label),
              Icon(h, ChevronRightIcon, {
                class:
                  "ms-auto transition-transform group-aria-expanded/section:rotate-90 motion-reduce:transition-none rtl:rotate-180 rtl:group-aria-expanded/section:rotate-90"
              })
            )
        }),
        open && pages
      )
    )
}

/** A page inside a `SidebarSection`. */
export const SidebarSubLink = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly label: string
    readonly current: boolean
    readonly link: ReturnType<Html.H<Msg>["a"]["class"]>
  }
) =>
  h.li.children(
    options.link
      .class(sidebarRowClass({ class: "h-7" }))
      .attr("aria-current", options.current ? "page" : undefined)
      .children(h.span.class("truncate").children(options.label))
  )
