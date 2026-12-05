// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/combobox"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled, decoded } from "../Controlled.ts"

const ComboboxOpenSchema = Schema.Boolean

const ComboboxElement = Html.customElement({
  tag: "ui-combobox",
  properties: {
    open: ComboboxOpenSchema,
    value: Schema.Unknown
  },
  events: {
    /** Runs when the input's text wants to change: typing, choosing an item, or closing with text that wasn't chosen. While an input method composes, `event.detail.composing` is `true`; search once it's `false`. */
    "querychange": change(Schema.String),
    /** Runs when the list wants to open or close. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "openchange": change(ComboboxOpenSchema),
    /** Runs once the list has finished opening or closing, after any animation. */
    "openchangecomplete": Schema.Unknown,
    /** Runs when the highlight moves, with the item's index among the visible items, so a virtualized list can scroll to it. */
    "highlight": Schema.Unknown,
    /** Runs when the highlight or scrolling reaches the last item, so the next page can load, like `createAsyncOptions`'s `loadMore`. Not again for the same items, unless the last load failed. */
    "loadmore": Schema.Unknown,
    /** Runs when `dismissible` refused a dismissal made on purpose: Escape, an outside press, back or a swipe. Focus or the window leaving is refused without it. Ask "Discard changes?" here. */
    "dismissattempt": Schema.Unknown,
    /** Runs when a user, a form reset or a controller wants to change the value. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "valuechange": change(Schema.Unknown)
  }
})

/**
 * Search a list of options and choose one or several values.
 *
 * @stability experimental
 */
export const Combobox = Object.assign(ComboboxElement, {
  /**
   * Binds `open` to the Model: `Combobox(h).pipe(Combobox.open(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  open: controlled<"open", "openchange", typeof ComboboxOpenSchema.Type>(
    "open",
    "openchange"
  ),

  /**
   * Binds `value` to the Model; `schema` decodes what <Combobox> sends.
   *
   * @stability experimental
   */
  value: decoded("value", "valuechange")
})

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxLabel = Html.customElement({ tag: "ui-combobox-label" })

/**
 * A wrapper, so the input stays a real input.
 *
 * @stability experimental
 */
export const ComboboxInput = Html.customElement({ tag: "ui-combobox-input" })

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxTrigger = Html.customElement({
  tag: "ui-combobox-trigger"
})

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxClear = Html.customElement({ tag: "ui-combobox-clear" })

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxContent = Html.customElement({
  tag: "ui-combobox-content"
})

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxList = Html.customElement({ tag: "ui-combobox-list" })

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxItem = Html.customElement({ tag: "ui-combobox-item" })

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxItemIndicator = Html.customElement({
  tag: "ui-combobox-item-indicator"
})

/**
 * An icon inside an item. Screen readers and filtering skip it.
 *
 * @stability experimental
 */
export const ComboboxItemIcon = Html.customElement({
  tag: "ui-combobox-item-icon"
})

/**
 * The selected item's icon, copied from its <ui-combobox-item-icon>, like next to the input.
 *
 * @stability experimental
 */
export const ComboboxValueIcon = Html.customElement({
  tag: "ui-combobox-value-icon"
})

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxGroup = Html.customElement({ tag: "ui-combobox-group" })

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxGroupLabel = Html.customElement({
  tag: "ui-combobox-group-label"
})

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxSeparator = Html.customElement({
  tag: "ui-combobox-separator"
})

/**
 * Without content, it offers to create the text: Create “…”. Listen for `create`.
 *
 * @stability experimental
 */
export const ComboboxCreate = Html.customElement({ tag: "ui-combobox-create" })

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxEmpty = Html.customElement({ tag: "ui-combobox-empty" })

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxStatus = Html.customElement({ tag: "ui-combobox-status" })

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxChips = Html.customElement({ tag: "ui-combobox-chips" })

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxChip = Html.customElement({ tag: "ui-combobox-chip" })

/**
 * "+2 more" once chips don't fit on the chips' line. Rendering it turns collapsing on.
 *
 * @stability experimental
 */
export const ComboboxChipsOverflow = Html.customElement({
  tag: "ui-combobox-chips-overflow"
})

/**
 * Its text, with what the input's text matched in <mark>. It holds text only.
 *
 * @stability experimental
 */
export const ComboboxItemText = Html.customElement({
  tag: "ui-combobox-item-text"
})

/**
 * Selects every item that matches, in its <ui-combobox-group> or in the whole list.
 *
 * @stability experimental
 */
export const ComboboxSelectAll = Html.customElement({
  tag: "ui-combobox-select-all"
})

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxChipRemove = Html.customElement({
  tag: "ui-combobox-chip-remove"
})

/**
 * Part of `<ui-combobox>`.
 *
 * @stability experimental
 */
export const ComboboxArrow = Html.customElement({ tag: "ui-combobox-arrow" })
