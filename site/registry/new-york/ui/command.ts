import { Icon } from "@/registry/new-york/lib/icon"
import { SearchIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { DialogContent, DialogTitle } from "@/registry/new-york/ui/dialog"
import { Schema } from "effect"
import type { View } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Command as CommandElement,
  CommandEmpty as CommandEmptyElement,
  CommandGroup as CommandGroupElement,
  CommandGroupLabel,
  CommandInput as CommandInputElement,
  CommandItem as CommandItemElement,
  CommandList as CommandListElement,
  CommandSeparator as CommandSeparatorElement
} from "ui-effect-sdk/command"

interface ClassOption {
  readonly class?: string | undefined
}

const CommandRoot = Html.customElement({
  tag: CommandElement.tag,
  events: {
    ...CommandElement.events,
    action: Schema.Struct({ value: Schema.String })
  }
})

/**
 * A search field over a list of commands. `action` carries the `value` of the one that ran:
 * `Command(h).on("action", ({ value }) => Message.RanCommand({ value })).children(CommandInput(h, { placeholder: "Search..." }), CommandEmpty(h).children("Nothing found."), CommandList(h).children(...))`.
 * Register its elements once: `import "@ui-sdk/web/command"`.
 */
export const Command = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  CommandRoot(h).class(
    cn(
      "bg-popover text-popover-foreground flex w-full flex-col overflow-hidden rounded-xl p-1 text-sm",
      options.class
    )
  )

/** The search field, named by its placeholder. */
export const CommandInput = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly placeholder: string }
) =>
  h.div.class(
    "border-input/60 bg-input/30 focus-within:border-ring m-1 mb-0 flex h-8 items-center gap-2 rounded-lg border px-2 transition-colors"
  ).children(
    Icon(h, SearchIcon, { class: "text-muted-foreground size-4 shrink-0" }),
    CommandInputElement(h).class("block min-w-0 flex-1").children(
      h.input
        .class(
          cn(
            "placeholder:text-muted-foreground w-full min-w-0 bg-transparent text-base outline-none md:text-sm",
            options.class
          )
        )
        .attrs({
          "aria-label": options.placeholder,
          placeholder: options.placeholder
        })
    )
  )

/** Shows while no command matches. Put it before the list. */
export const CommandEmpty = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  CommandEmptyElement(h).class(
    cn(
      "text-muted-foreground block text-center data-empty:py-6 not-[:defined]:hidden [&[hidden]]:hidden",
      options.class
    )
  )

/** The commands. It scrolls past 18rem. */
export const CommandList = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  CommandListElement(h).class(
    cn(
      "block max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto overscroll-contain outline-none [&[hidden]]:hidden",
      options.class
    )
  )

/** Commands under a heading: `CommandGroup(h, "Settings").children(CommandItem(h)...)`. */
export const CommandGroup = <Msg>(
  h: Html.H<Msg>,
  heading: string,
  ...items: ReadonlyArray<View.Content<Msg>>
) =>
  CommandGroupElement(h).class("block p-1 [&[hidden]]:hidden").children(
    CommandGroupLabel(h).class(
      "text-muted-foreground block px-2 py-1.5 text-xs font-medium"
    ).children(heading),
    ...items
  )

/** One command: `CommandItem(h).attr("value", "invite").children(Icon(h, UserIcon), "Invite")`. `.attr("disabled", "")` keeps it from running. */
export const CommandItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  CommandItemElement(h).class(
    cn(
      "data-highlighted:bg-accent data-highlighted:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&[hidden]]:hidden [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      options.class
    )
  )

export const CommandSeparator = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  CommandSeparatorElement(h).class(
    cn("bg-border -mx-1 my-1 block h-px [&[hidden]]:hidden", options.class)
  )

/** The keys beside a command: `CommandShortcut(h).children("⌘P")`. It only shows them; handle them with `HtmlSubscription.shortcuts`. */
export const CommandShortcut = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.span.class(
    cn(
      "text-muted-foreground ms-auto ps-4 text-xs tracking-widest",
      options.class
    )
  )

/**
 * A `Command` in a dialog, near the top of the screen. It opens at once, since
 * a shortcut opens it many times a day. It goes in `Dialog(h)`, after
 * `DialogTrigger` and `DialogBackdrop(h, { class: "transition-none" })`: `CommandDialogContent(h, "Search commands", Command(h)...)`.
 */
export const CommandDialogContent = <Msg>(
  h: Html.H<Msg>,
  title: string,
  command: View.Content<Msg>
) =>
  DialogContent(h, {
    class:
      "top-1/5 block translate-y-0 overflow-hidden p-0 transition-none sm:max-w-md"
  }).children(
    DialogTitle(h, { class: "sr-only" }).children(title),
    command
  )
