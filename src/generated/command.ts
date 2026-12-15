// Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/command"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const CommandPagesSchema = Schema.Array(Schema.String)

const CommandElement = Html.customElement({
  tag: "ui-command",
  properties: {
    pages: CommandPagesSchema
  },
  events: {
    /** Runs when the highlight moves: arrow keys, the pointer, typing, a page change or a controller. `event.detail.index` says where the command is, for virtualized lists. */
    "valuechange": change(Schema.NullOr(Schema.String)),
    /** Runs when the search text wants to change: typing, opening a page, going back, or a controller. */
    "querychange": change(Schema.String),
    /** Runs when a page opens or Backspace or Escape goes back. */
    "pageschange": change(CommandPagesSchema),
    /** Runs when a command runs, with its value: Enter, a click, or its shortcut. Return a Promise to mark the command pending until it settles: it gets `data-pending`, `aria-busy` and `aria-disabled`, and running it again waits. A rejection puts the reason in its `error` state until the next run. */
    "action": Schema.Unknown,
    /** Runs when the highlight or scrolling reaches the last command, so the next page can load, like `createAsyncOptions`'s `loadMore`. Not again for the same commands, unless the last load failed. */
    "loadmore": Schema.Unknown
  }
})

/**
 * Search commands, run actions, and open pages of more choices.
 *
 * @stability experimental
 */
export const Command = Object.assign(CommandElement, {
  /**
   * Binds `pages` to the Model: `Command(h).pipe(Command.pages(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  pages: controlled<"pages", "pageschange", typeof CommandPagesSchema.Type>(
    "pages",
    "pageschange"
  )
})

/**
 * A wrapper, so the field stays a real input.
 *
 * @stability experimental
 */
export const CommandInput = Html.customElement({ tag: "ui-command-input" })

/**
 * Part of `<ui-command>`.
 *
 * @stability experimental
 */
export const CommandList = Html.customElement({ tag: "ui-command-list" })

/**
 * Its text, with what the search matched in <mark>. It holds text only.
 *
 * @stability experimental
 */
export const CommandItemText = Html.customElement({
  tag: "ui-command-item-text"
})

/**
 * Part of `<ui-command>`.
 *
 * @stability experimental
 */
export const CommandItem = Html.customElement({
  tag: "ui-command-item",
  events: {
    /** Runs when the command runs, before `action`, with the click or key press that ran it, or a new `select` Event for a shortcut or a controller's `run()`. Call `event.preventDefault()` to skip `action` and the page. Return a Promise to mark the command pending until it settles, like `action`. `event.detail.source` says how it was chosen, like `"agent"`. */
    "select": Schema.Unknown
  }
})

/**
 * Part of `<ui-command>`.
 *
 * @stability experimental
 */
export const CommandShortcut = Html.customElement({
  tag: "ui-command-shortcut"
})

/**
 * A wrapper that doesn't split the list for assistive technology.
 *
 * @stability experimental
 */
export const CommandPage = Html.customElement({ tag: "ui-command-page" })

/**
 * An icon inside a command. Screen readers and filtering skip it.
 *
 * @stability experimental
 */
export const CommandItemIcon = Html.customElement({
  tag: "ui-command-item-icon"
})

/**
 * Part of `<ui-command>`.
 *
 * @stability experimental
 */
export const CommandGroup = Html.customElement({ tag: "ui-command-group" })

/**
 * Part of `<ui-command>`.
 *
 * @stability experimental
 */
export const CommandGroupLabel = Html.customElement({
  tag: "ui-command-group-label"
})

/**
 * Part of `<ui-command>`.
 *
 * @stability experimental
 */
export const CommandSeparator = Html.customElement({
  tag: "ui-command-separator"
})

/**
 * Part of `<ui-command>`.
 *
 * @stability experimental
 */
export const CommandEmpty = Html.customElement({ tag: "ui-command-empty" })

/**
 * Part of `<ui-command>`.
 *
 * @stability experimental
 */
export const CommandStatus = Html.customElement({ tag: "ui-command-status" })
