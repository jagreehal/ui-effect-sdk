// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/tree"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const TreeValueSchema = Schema.Union([
  Schema.String,
  Schema.Array(Schema.String),
  Schema.Null
])

const TreeExpandedSchema = Schema.Array(Schema.String)

const TreeCheckedSchema = Schema.Array(Schema.String)

const TreeElement = Html.customElement({
  tag: "ui-tree",
  properties: {
    value: TreeValueSchema,
    expanded: TreeExpandedSchema,
    checked: TreeCheckedSchema
  },
  events: {
    /** Runs when the selection wants to change. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "valuechange": change(TreeValueSchema),
    /** Runs when branches want to expand or collapse. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "expandedchange": change(TreeExpandedSchema),
    /** Runs when checkboxes want to change. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "checkedchange": change(TreeCheckedSchema),
    /** Runs when an item is pressed or Enter is pressed on it, apart from selecting it, like opening a file. Return a Promise to mark the item pending until it settles. */
    "action": Schema.Unknown,
    /** Runs when the keyboard moves focus to an item, with its row among the items that show, from 0. A virtualized list scrolls that row into view here, so an item it hasn't rendered can take focus once it does. */
    "highlight": Schema.Unknown
  }
})

/**
 * Browse a hierarchy of files, pages, or choices with expandable branches.
 *
 * @stability experimental
 */
export const Tree = Object.assign(TreeElement, {
  /**
   * Binds `value` to the Model: `Tree(h).pipe(Tree.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<"value", "valuechange", typeof TreeValueSchema.Type>(
    "value",
    "valuechange"
  ),

  /**
   * Binds `expanded` to the Model: `Tree(h).pipe(Tree.expanded(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  expanded: controlled<
    "expanded",
    "expandedchange",
    typeof TreeExpandedSchema.Type
  >("expanded", "expandedchange"),

  /**
   * Binds `checked` to the Model: `Tree(h).pipe(Tree.checked(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  checked: controlled<
    "checked",
    "checkedchange",
    typeof TreeCheckedSchema.Type
  >("checked", "checkedchange")
})

/**
 * An item's parent is the item around it, and a group inside it makes it a branch.
 *
 * @stability experimental
 */
export const TreeItem = Html.customElement({ tag: "ui-tree-item" })

/**
 * Part of `<ui-tree>`.
 *
 * @stability experimental
 */
export const TreeItemLabel = Html.customElement({ tag: "ui-tree-item-label" })

/**
 * Part of `<ui-tree>`.
 *
 * @stability experimental
 */
export const TreeItemIndicator = Html.customElement({
  tag: "ui-tree-item-indicator"
})

/**
 * Part of `<ui-tree>`.
 *
 * @stability experimental
 */
export const TreeItemCheckbox = Html.customElement({
  tag: "ui-tree-item-checkbox"
})

/**
 * Part of `<ui-tree>`.
 *
 * @stability experimental
 */
export const TreeGroup = Html.customElement({ tag: "ui-tree-group" })
