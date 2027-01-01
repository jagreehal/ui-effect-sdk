import { Icon } from "@/registry/new-york/lib/icon"
import { PinIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The pin buttons, by item id. A pinned row moves to another list, so send
 * focus after it and let the browser glide the rows, from your `update`:
 *
 * `$.evolve({ pinned }).viewTransition().run(HtmlCommand.focus(PinButtonRef.at(id), () => Component.noop))`
 *
 * Effect UI skips the glide when people ask for reduced motion.
 */
export const PinButtonRef = Html.ref("PinButton", "button")

/** One section under its heading: `PinListSection(h, { label: "Pinned" }).children(rows)`. Leave it out when it's empty. */
export const PinListSection = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly label: string }
) =>
  h.ul
    .class(cn("flex flex-col gap-2", options.class))
    .attr("aria-label", options.label)
    .forward((list) =>
      h.section.key(options.label).class("flex w-full flex-col gap-2").children(
        h.h3.class("text-muted-foreground px-3 text-sm").children(
          options.label
        ),
        list
      )
    )

/** One row: an icon, a title and a description, then its `PinListButton`. `id` names it as it glides, so it's unique on the page. */
export const PinListItem = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly id: string }
) =>
  h.li
    .key(options.id)
    .class(
      cn(
        "group/pin bg-muted hover:bg-muted/70 flex items-center gap-3 rounded-2xl p-2 text-sm transition-colors motion-reduce:transition-none",
        options.class
      )
    )
    .style({ viewTransitionName: `pin-list-${options.id}` })

/** The square behind a row's icon. */
export const PinListMedia = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span
    .class(
      cn(
        "bg-background grid size-9 shrink-0 place-items-center rounded-lg [&_svg]:size-4",
        options.class
      )
    )
    .attr("aria-hidden", "true")

/** The row's text: a title and a quieter line under it. */
export const PinListText = <Msg>(
  h: Html.H<Msg>,
  options: { readonly title: string; readonly description: string }
) =>
  h.span.class("flex min-w-0 flex-1 flex-col").children(
    h.span.class("truncate font-medium").children(options.title),
    h.span.class("text-muted-foreground truncate text-xs").children(
      options.description
    )
  )

/**
 * Pins the row, or unpins it: `PinListButton(h, { id, name, pinned }).on("click", Message.ToggledPin({ id }))`.
 * An unpinned row shows it on hover and focus, and always on a touch screen.
 */
export const PinListButton = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly id: string
    readonly name: string
    readonly pinned: boolean
  }
) =>
  h.button
    .ref(PinButtonRef.at(options.id))
    .class(
      cn(
        "focus-visible:ring-ring/50 aria-pressed:bg-primary aria-pressed:text-primary-foreground bg-background grid size-8 shrink-0 place-items-center rounded-full transition-opacity outline-none focus-visible:opacity-100 focus-visible:ring-3 motion-reduce:transition-none [&_svg]:size-4",
        !options.pinned &&
          "pointer-fine:opacity-0 pointer-fine:group-hover/pin:opacity-100 pointer-fine:focus-visible:opacity-100",
        options.class
      )
    )
    .attrs({
      type: "button",
      "aria-label": `Pin ${options.name}`,
      "aria-pressed": options.pinned ? "true" : "false"
    })
    .children(
      Icon(h, PinIcon, {
        class: options.pinned ? "fill-current" : undefined
      })
    )
