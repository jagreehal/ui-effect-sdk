// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/waterfall"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const WaterfallValueSchema = Schema.NullOr(Schema.String)

const WaterfallExpandedSchema = Schema.Array(Schema.String)

const WaterfallElement = Html.customElement({
  tag: "ui-waterfall",
  properties: {
    value: WaterfallValueSchema,
    expanded: WaterfallExpandedSchema
  },
  events: {
    /** Runs when the selection wants to change. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "valuechange": change(WaterfallValueSchema),
    /** Runs when spans want to expand or collapse. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "expandedchange": change(WaterfallExpandedSchema),
    /** Runs when the keyboard moves focus to a row, with its place among the rows that show, from 0. A waterfall that renders only the rows in view scrolls that row into view here, so it can take focus once it renders. */
    "highlight": Schema.Unknown
  }
})

/**
 * Show a trace or a page's requests as bars on a shared time axis, with spans that expand to show what they started.
 *
 * @stability experimental
 */
export const Waterfall = Object.assign(WaterfallElement, {
  /**
   * Binds `value` to the Model: `Waterfall(h).pipe(Waterfall.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<"value", "valuechange", typeof WaterfallValueSchema.Type>(
    "value",
    "valuechange"
  ),

  /**
   * Binds `expanded` to the Model: `Waterfall(h).pipe(Waterfall.expanded(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  expanded: controlled<
    "expanded",
    "expandedchange",
    typeof WaterfallExpandedSchema.Type
  >("expanded", "expandedchange")
})

/**
 * Part of `<ui-waterfall>`.
 *
 * @stability experimental
 */
export const WaterfallHeaderRow = Html.customElement({
  tag: "ui-waterfall-header-row"
})

/**
 * Part of `<ui-waterfall>`.
 *
 * @stability experimental
 */
export const WaterfallColumnHeader = Html.customElement({
  tag: "ui-waterfall-column-header"
})

/**
 * Part of `<ui-waterfall>`.
 *
 * @stability experimental
 */
export const WaterfallAxis = Html.customElement({ tag: "ui-waterfall-axis" })

/**
 * Part of `<ui-waterfall>`.
 *
 * @stability experimental
 */
export const WaterfallTick = Html.customElement({ tag: "ui-waterfall-tick" })

/**
 * Part of `<ui-waterfall>`.
 *
 * @stability experimental
 */
export const WaterfallMark = Html.customElement({ tag: "ui-waterfall-mark" })

/**
 * Part of `<ui-waterfall>`.
 *
 * @stability experimental
 */
export const WaterfallRow = Html.customElement({ tag: "ui-waterfall-row" })

/**
 * Part of `<ui-waterfall>`.
 *
 * @stability experimental
 */
export const WaterfallRowHeader = Html.customElement({
  tag: "ui-waterfall-row-header"
})

/**
 * Part of `<ui-waterfall>`.
 *
 * @stability experimental
 */
export const WaterfallIndicator = Html.customElement({
  tag: "ui-waterfall-indicator"
})

/**
 * Part of `<ui-waterfall>`.
 *
 * @stability experimental
 */
export const WaterfallCell = Html.customElement({ tag: "ui-waterfall-cell" })

/**
 * Part of `<ui-waterfall>`.
 *
 * @stability experimental
 */
export const WaterfallBar = Html.customElement({ tag: "ui-waterfall-bar" })
