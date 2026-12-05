// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/listbox"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { decoded } from "../Controlled.ts"

const ListboxElement = Html.customElement({
  tag: "ui-listbox",
  properties: {
    value: Schema.Unknown
  },
  events: {
    /** Runs when focus moves to another item, with its index among the items, so a virtualized list can scroll to it. */
    "highlight": Schema.Unknown,
    /** Runs when a user, a form reset or a controller wants to change the value. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "valuechange": change(Schema.Unknown)
  }
})

/**
 * Choose one or several options from an always-visible list.
 *
 * @stability experimental
 */
export const Listbox = Object.assign(ListboxElement, {
  /**
   * Binds `value` to the Model; `schema` decodes what <Listbox> sends.
   *
   * @stability experimental
   */
  value: decoded("value", "valuechange")
})

/**
 * Part of `<ui-listbox>`.
 *
 * @stability experimental
 */
export const ListboxItem = Html.customElement({ tag: "ui-listbox-item" })

/**
 * Part of `<ui-listbox>`.
 *
 * @stability experimental
 */
export const ListboxItemIndicator = Html.customElement({
  tag: "ui-listbox-item-indicator"
})

/**
 * An icon inside an item. Screen readers and typeahead skip it.
 *
 * @stability experimental
 */
export const ListboxItemIcon = Html.customElement({
  tag: "ui-listbox-item-icon"
})

/**
 * Part of `<ui-listbox>`.
 *
 * @stability experimental
 */
export const ListboxGroup = Html.customElement({ tag: "ui-listbox-group" })

/**
 * Part of `<ui-listbox>`.
 *
 * @stability experimental
 */
export const ListboxGroupLabel = Html.customElement({
  tag: "ui-listbox-group-label"
})

/**
 * Part of `<ui-listbox>`.
 *
 * @stability experimental
 */
export const ListboxSeparator = Html.customElement({
  tag: "ui-listbox-separator"
})
