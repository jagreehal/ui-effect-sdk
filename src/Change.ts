import * as Schema from "effect/Schema"

/**
 * The `detail` of a ui-sdk change event, such as `valuechange` or
 * `openchange`: the requested `value`, the `reason` and the `source`
 * (`keyboard`, `mouse`, `agent`, ...). `reason` and `source` stay plain
 * strings, so a reason or source a later ui-sdk adds still decodes.
 *
 * Narrow an element's value by rebinding its event with your own Schema:
 *
 * ```ts
 * const CurrencySelect = Html.customElement({
 *   tag: Select.tag,
 *   events: { ...Select.events, valuechange: change(Schema.NullOr(Currency)) }
 * })
 * ```
 *
 * @stability experimental
 */
export const change = <V extends Schema.Top>(value: V): Schema.Struct<{
  readonly value: V
  readonly reason: Schema.String
  readonly source: Schema.String
}> => Schema.Struct({ value, reason: Schema.String, source: Schema.String })
