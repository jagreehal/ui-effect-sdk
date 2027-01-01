import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import type { NavItem } from "@/registry/new-york/ui/menu-dock"
import { NavArrowKeys, NavControl } from "@/registry/new-york/ui/menu-dock"
import type { Html } from "effect/ui/html"

const itemClass =
  "hover:text-foreground/80 focus-visible:ring-ring/50 text-foreground/45 aria-[current]:text-foreground grid size-14 cursor-pointer place-items-center rounded-lg transition-colors outline-none focus-visible:ring-3"

/**
 * A row of icons under a light. The Model says which one is lit, and the light slides to it:
 * `LimelightNav(h, { label: "Main", items, value: model.section, onChoose: (section) => Message.ChoseSection({ section }) })`.
 * Each item's `label` names its icon for screen readers.
 */
export const LimelightNav = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    readonly label: string
    readonly items: ReadonlyArray<NavItem>
    readonly value: string
    readonly onChoose: (value: string) => Msg
  }
) => {
  const { items, onChoose, value } = options
  const at = items.findIndex((item) => item.value === value)

  return h.nav
    .class(
      cn(
        "bg-card relative w-fit max-w-full overflow-hidden rounded-xl border px-1.5",
        options.class
      )
    )
    .attr("aria-label", options.label)
    .children(
      h.ul
        .class("relative flex")
        .attr("data-orientation", "horizontal")
        .style({ "--at": String(at) })
        .onMount(NavArrowKeys())
        .children(
          // As wide as one item, so moving by its own size moves one item along.
          at !== -1 &&
            h.li
              .key("light")
              .class(
                "pointer-events-none absolute inset-y-0 start-0 w-14 translate-x-[calc(var(--at)*100%)] transition-transform duration-250 ease-in-out motion-reduce:transition-none rtl:translate-x-[calc(var(--at)*-100%)]"
              )
              .attrs({ role: "presentation", "aria-hidden": "true" })
              .children(
                h.span.class(
                  "from-foreground/30 absolute inset-x-0 top-1 h-14 bg-linear-to-b to-transparent [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)]"
                ),
                h.span.class(
                  "bg-foreground absolute inset-x-2 top-0 h-1 rounded-b-full shadow-[0_6px_16px_var(--foreground)]"
                )
              ),
          items.map((item) =>
            h.li.key(item.value).class("relative").children(
              NavControl(
                h,
                {
                  item,
                  class: itemClass,
                  label: item.label,
                  current: item.value === value,
                  onChoose
                },
                Icon(h, item.icon, { class: "size-5" })
              )
            )
          )
        )
    )
}
