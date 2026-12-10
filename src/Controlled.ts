/**
 * Binds the state ui-sdk lets an app control (`value`, `checked`, `open`,
 * `pressed`, ...) to the Model, so the Model is the only source of truth.
 *
 * Each combinator writes the property and handles its change event with
 * `preventDefault: "always"`: ui-sdk cancels its own change, `update`
 * decides, and the render writes the result. ui-sdk fires no event for a
 * property write, so nothing loops, and a refused or rewritten change shows
 * the Model's value.
 *
 * @stability experimental
 */
import * as Cause from "effect/Cause"
import * as Exit from "effect/Exit"
import * as Schema from "effect/Schema"
import type { View } from "effect/ui"

/**
 * What a change reports besides its value: `reason`, such as `"item-press"`,
 * and `source`: `"mouse"`, `"keyboard"`, `"touch"`, `"pen"`, `"virtual"`,
 * `"programmatic"` or `"agent"`.
 *
 * @stability experimental
 */
export interface ChangeInfo {
  readonly reason: string
  readonly source: string
}

/**
 * Turns a requested value into a message, or `undefined` to send none.
 *
 * @stability experimental
 */
export type OnChange<V, Msg> = (value: V, change: ChangeInfo) => Msg | undefined

interface Detail<V> {
  readonly value: V
  readonly reason: string
  readonly source: string
}

const owned = { preventDefault: "always" } as const

const info = ({ reason, source }: ChangeInfo): ChangeInfo => ({
  reason,
  source
})

/**
 * A builder with the property `K` and its change event `E`.
 *
 * @stability experimental
 */
export interface Controllable<
  Self,
  K extends string,
  E extends string,
  In,
  Out,
  Msg
> {
  prop(name: K, value: In): Self
  on(
    event: E,
    handler: (detail: Detail<Out>) => Msg | undefined,
    options?: typeof owned
  ): Self
}

/**
 * What a combinator returns: a function `pipe` applies to an element's builder.
 *
 * @stability experimental
 */
export type Combinator<K extends string, E extends string, In, Out, Msg> = <
  Self extends Controllable<Self, K, E, In, Out, Msg>
>(self: Self) => Self

/**
 * A combinator for a key ui-sdk leaves untyped, such as a Select's `value`:
 * `schema` decodes what the element sends. A value it rejects sends no
 * message, and the element keeps showing the Model's value.
 *
 * @stability experimental
 */
export const decoded =
  <const K extends string, const E extends string>(
    key: K,
    event: E
  ): Decoded<K, E> =>
  <V, Msg>(
    schema: Schema.Decoder<V>,
    value: V,
    onChange: OnChange<V, Msg>
  ): Combinator<K, E, V, unknown, Msg> => {
    const decode = Schema.decodeUnknownExit(schema)

    return (self) =>
      self.prop(key, value).on(event, (detail) => {
        const exit = decode(detail.value)

        if (Exit.isSuccess(exit)) {
          return onChange(exit.value, info(detail))
        }

        // oxlint-disable-next-line no-console -- a handler can't fail, and Html.customElement reports rejected details the same way
        console.error(
          `[ui-effect-sdk] <${event}> sent a value its Schema rejects, so it sends no message. ${
            Cause.pretty(exit.cause)
          }`
        )

        return undefined
      }, owned)
  }

/**
 * The combinator `controlled` makes, for one key.
 *
 * @stability experimental
 */
export interface Controlled<K extends string, E extends string, V> {
  <Msg>(value: V, onChange: OnChange<V, Msg>): Combinator<K, E, V, V, Msg>
  /** Narrows the value with `schema`, which decodes what the element sends. */
  readonly as: Decoded<K, E>
}

/**
 * The combinator `decoded` makes: `schema` decodes what the element sends.
 *
 * @stability experimental
 */
export type Decoded<K extends string, E extends string> = <V, Msg>(
  schema: Schema.Decoder<V>,
  value: V,
  onChange: OnChange<V, Msg>
) => Combinator<K, E, V, unknown, Msg>

/**
 * A combinator for a key whose value ui-sdk types, such as `checked`.
 * `.as(schema, value, onChange)` narrows it, like a one-thumb Slider's
 * `number | number[]` to `number`.
 *
 * @stability experimental
 */
export const controlled = <const K extends string, const E extends string, V>(
  key: K,
  event: E
): Controlled<K, E, V> =>
  Object.assign(
    <Msg>(value: V, onChange: OnChange<V, Msg>): Combinator<K, E, V, V, Msg> =>
    (self) =>
      self.prop(key, value).on(
        event,
        (detail) => onChange(detail.value, info(detail)),
        owned
      ),
    { as: decoded(key, event) }
  )

/**
 * What a text field's `text` takes: its native `input` or `textarea`, the
 * Model's `value`, `onChange`, and any other `children`, like a password
 * toggle.
 *
 * The Model writes the native control, not the custom element, and the change
 * isn't canceled: Effect UI controls an input's `value` itself, writing the
 * Model back after each edit and keeping the caret where the person typed.
 * Canceling and writing back through the custom element moves the caret to
 * the end.
 *
 * @stability experimental
 */
export interface TextField<Msg, N> {
  readonly input: N
  readonly value: string
  readonly onChange: OnChange<string, Msg>
  readonly children?: ReadonlyArray<View.Input<Msg, never>> | undefined
}

/**
 * What `Autocomplete.text` takes: a `TextField` whose native `input` sits
 * inside a part. `children` gets that input with the Model's value on it, to
 * place in the part that holds it.
 *
 * The Model writes the element's value and the native input, and no change is
 * canceled, so `update` has to accept the text: a refused edit would stay in
 * the element.
 *
 * @stability experimental
 */
export interface NestedTextField<Msg, N> {
  readonly input: N
  readonly value: string
  readonly onChange: OnChange<string, Msg>
  readonly children: (
    input: View.Input<Msg, never>
  ) => ReadonlyArray<View.Input<Msg, never>>
}

/**
 * A native text control Effect UI controls: `h.input` or `h.textarea`.
 *
 * @stability experimental
 */
export interface NativeText<Msg> {
  value(value: string): View.Input<Msg, never>
}
