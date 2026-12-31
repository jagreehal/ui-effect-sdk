import type { IconData } from "@/registry/new-york/lib/icon"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { Effect, Stream } from "effect"
import type { View } from "effect/ui"
import { Mount } from "effect/ui"
import type { Html } from "effect/ui/html"

/** One place to go. With an `href` it's a link, without one a button. */
export interface NavItem {
  readonly value: string
  readonly label: string
  readonly icon: IconData
  readonly href?: string | undefined
}

/** The keys that go back and on: up and down in a rail, and swapped in right-to-left text. */
const arrows = (node: HTMLElement): ReadonlyArray<string> => {
  if (node.dataset["orientation"] === "vertical") {
    return ["ArrowUp", "ArrowDown"]
  }

  return getComputedStyle(node).direction === "rtl"
    ? ["ArrowRight", "ArrowLeft"]
    : ["ArrowLeft", "ArrowRight"]
}

const moveFocus = (node: HTMLElement) => (event: KeyboardEvent): void => {
  const items = [...node.querySelectorAll<HTMLElement>("a[href], button")]
  const at = items.findIndex((item) => item.matches(":focus"))
  const [previous, next] = arrows(node)

  const to = new Map([
    [previous, at - 1],
    [next, (at + 1) % items.length],
    ["Home", 0],
    ["End", -1]
  ]).get(event.key)

  const held = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey

  if (at !== -1 && to !== undefined && !held) {
    event.preventDefault()
    items.at(to)?.focus()
  }
}

/** Moves focus between a list's links and buttons with the arrow keys, Home and End. All stay in the Tab order. */
export const NavArrowKeys = Mount.makeStream(
  "NavArrowKeys",
  {},
  (node: HTMLElement) =>
    Stream.callback<never>(() => {
      const onKeyDown = moveFocus(node)

      return Effect.acquireRelease(
        Effect.sync(() => node.addEventListener("keydown", onKeyDown)),
        () => Effect.sync(() => node.removeEventListener("keydown", onKeyDown))
      )
    })
)

/** An item's link or button, marked while it's the current one. */
export const NavControl = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly item: NavItem
    readonly class: string
    /** Names an item that shows only its icon. */
    readonly label?: string | undefined
    readonly current: boolean
    readonly onChoose: (value: string) => Msg
  },
  ...children: View.Children<Msg, never>
) =>
  options.item.href === undefined
    ? h.button.class(options.class)
      .attrs({
        type: "button",
        "aria-label": options.label,
        "aria-current": options.current ? "true" : undefined
      })
      .on("click", options.onChoose(options.item.value))
      .children(...children)
    : h.a.class(options.class)
      .attrs({
        href: options.item.href,
        "aria-label": options.label,
        "aria-current": options.current ? "page" : undefined
      })
      .on("click", options.onChoose(options.item.value))
      .children(...children)

const itemClass =
  "group/item text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 aria-[current]:text-primary flex size-full cursor-pointer items-center gap-1.5 rounded-lg px-1 py-2 text-xs font-medium transition-colors outline-none focus-visible:ring-3 sm:px-3"

/**
 * A bar of labeled icons. The Model says which one is chosen, and the underline slides to it:
 * `MenuDock(h, { label: "Main", items, value: model.section, onChoose: (section) => Message.ChoseSection({ section }) })`.
 * `orientation: "vertical"` makes it a rail with the marker at its start.
 */
export const MenuDock = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    readonly label: string
    readonly items: ReadonlyArray<NavItem>
    readonly value: string
    readonly onChoose: (value: string) => Msg
    readonly orientation?: "horizontal" | "vertical" | undefined
  }
) => {
  const { items, onChoose, value } = options
  const vertical = options.orientation === "vertical"
  const at = items.findIndex((item) => item.value === value)

  return h.nav
    .class(
      cn(
        "bg-card w-fit max-w-full rounded-xl border p-1.5",
        options.class
      )
    )
    .attr("aria-label", options.label)
    .children(
      h.ul
        .class(
          cn(
            "relative grid",
            vertical ? "auto-rows-fr" : "auto-cols-fr grid-flow-col"
          )
        )
        .attr("data-orientation", vertical ? "vertical" : "horizontal")
        .style({ "--at": String(at), "--count": String(items.length) })
        .onMount(NavArrowKeys())
        .children(
          items.map((item) => {
            const current = item.value === value

            return h.li.key(item.value).children(
              NavControl(
                h,
                {
                  item,
                  class: cn(itemClass, !vertical && "flex-col"),
                  current,
                  onChoose
                },
                h.span
                  .class(
                    current &&
                      "animate-[menu-dock-hop_200ms_ease-out] motion-reduce:animate-none"
                  )
                  .children(Icon(h, item.icon, { class: "size-5" })),
                item.label
              )
            )
          }),
          // As big as one item, so moving by its own size moves one item along.
          at !== -1 &&
            h.li
              .key("marker")
              .class(
                cn(
                  "pointer-events-none absolute start-0 flex transition-transform duration-200 ease-out motion-reduce:transition-none",
                  vertical
                    ? "top-0 h-[calc(100%/var(--count))] translate-y-[calc(var(--at)*100%)] items-center"
                    : "bottom-0 w-[calc(100%/var(--count))] translate-x-[calc(var(--at)*100%)] justify-center rtl:translate-x-[calc(var(--at)*-100%)]"
                )
              )
              .attrs({ role: "presentation", "aria-hidden": "true" })
              .children(
                h.span.class(
                  cn(
                    "bg-primary rounded-full",
                    vertical ? "h-5 w-0.5" : "h-0.5 w-8"
                  )
                )
              )
        )
    )
}
