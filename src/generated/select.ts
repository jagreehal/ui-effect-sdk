// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/select"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled, decoded } from "../Controlled.ts"

const SelectOpenSchema = Schema.Boolean

const SelectElement = Html.customElement({
  tag: "ui-select",
  properties: {
    open: SelectOpenSchema,
    value: Schema.Unknown
  },
  events: {
    /** Runs when the list wants to open or close. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "openchange": change(SelectOpenSchema),
    /** Runs once the list has finished opening or closing, after any animation. */
    "openchangecomplete": Schema.Unknown,
    /** Runs when the search field's text wants to change: typing, or closing the list, which empties it. */
    "querychange": change(Schema.String),
    /** Runs when the highlight or scrolling reaches the last item, so the next page can load, like `createAsyncOptions`'s `loadMore`. Not again for the same items, unless the last load failed. */
    "loadmore": Schema.Unknown,
    /** Runs when the highlight moves, with the item's index among the visible items, so a virtualized list can scroll to it. */
    "highlight": Schema.Unknown,
    /** Runs when `dismissible` refused a dismissal made on purpose: Escape, an outside press, back or a swipe. Focus or the window leaving is refused without it. Ask "Discard changes?" here. */
    "dismissattempt": Schema.Unknown,
    /** Runs when a user, a form reset or a controller wants to change the value. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "valuechange": change(Schema.Unknown)
  }
})

/**
 * Choose one value or several from a popup list.
 *
 * @stability experimental
 */
export const Select = Object.assign(SelectElement, {
  /**
   * Binds `open` to the Model: `Select(h).pipe(Select.open(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  open: controlled<"open", "openchange", typeof SelectOpenSchema.Type>(
    "open",
    "openchange"
  ),

  /**
   * Binds `value` to the Model; `schema` decodes what <Select> sends.
   *
   * @stability experimental
   */
  value: decoded("value", "valuechange")
})

/**
 * Part of `<ui-select>`.
 *
 * @stability experimental
 */
export const SelectLabel = Html.customElement({ tag: "ui-select-label" })

/**
 * A wrapper, so the trigger stays a real button. An empty button shows the value.
 *
 * @stability experimental
 */
export const SelectTrigger = Html.customElement({ tag: "ui-select-trigger" })

/**
 * Part of `<ui-select>`.
 *
 * @stability experimental
 */
export const SelectValue = Html.customElement({ tag: "ui-select-value" })

/**
 * Part of `<ui-select>`.
 *
 * @stability experimental
 */
export const SelectClear = Html.customElement({ tag: "ui-select-clear" })

/**
 * Part of `<ui-select>`.
 *
 * @stability experimental
 */
export const SelectContent = Html.customElement({ tag: "ui-select-content" })

/**
 * Part of `<ui-select>`.
 *
 * @stability experimental
 */
export const SelectList = Html.customElement({ tag: "ui-select-list" })

/**
 * A wrapper, so the search field stays a real input.
 *
 * @stability experimental
 */
export const SelectInput = Html.customElement({ tag: "ui-select-input" })

/**
 * Part of `<ui-select>`.
 *
 * @stability experimental
 */
export const SelectEmpty = Html.customElement({ tag: "ui-select-empty" })

/**
 * Part of `<ui-select>`.
 *
 * @stability experimental
 */
export const SelectStatus = Html.customElement({ tag: "ui-select-status" })

/**
 * Its text, with what the search matched in <mark>. It holds text only.
 *
 * @stability experimental
 */
export const SelectItemText = Html.customElement({ tag: "ui-select-item-text" })

/**
 * Selects every item that matches, in its <ui-select-group> or in the whole list.
 *
 * @stability experimental
 */
export const SelectSelectAll = Html.customElement({
  tag: "ui-select-select-all"
})

/**
 * Part of `<ui-select>`.
 *
 * @stability experimental
 */
export const SelectItem = Html.customElement({ tag: "ui-select-item" })

/**
 * Part of `<ui-select>`.
 *
 * @stability experimental
 */
export const SelectItemIndicator = Html.customElement({
  tag: "ui-select-item-indicator"
})

/**
 * An icon inside an item. Screen readers, typeahead and the search skip it.
 *
 * @stability experimental
 */
export const SelectItemIcon = Html.customElement({ tag: "ui-select-item-icon" })

/**
 * The selected item's icon, copied from its <ui-select-item-icon>, like before the value in the trigger.
 *
 * @stability experimental
 */
export const SelectValueIcon = Html.customElement({
  tag: "ui-select-value-icon"
})

/**
 * Part of `<ui-select>`.
 *
 * @stability experimental
 */
export const SelectGroup = Html.customElement({ tag: "ui-select-group" })

/**
 * Part of `<ui-select>`.
 *
 * @stability experimental
 */
export const SelectGroupLabel = Html.customElement({
  tag: "ui-select-group-label"
})

/**
 * Part of `<ui-select>`.
 *
 * @stability experimental
 */
export const SelectSeparator = Html.customElement({
  tag: "ui-select-separator"
})

/**
 * Part of `<ui-select>`.
 *
 * @stability experimental
 */
export const SelectArrow = Html.customElement({ tag: "ui-select-arrow" })

/**
 * Part of `<ui-select>`.
 *
 * @stability experimental
 */
export const SelectScrollUpArrow = Html.customElement({
  tag: "ui-select-scroll-up-arrow"
})

/**
 * Part of `<ui-select>`.
 *
 * @stability experimental
 */
export const SelectScrollDownArrow = Html.customElement({
  tag: "ui-select-scroll-down-arrow"
})
