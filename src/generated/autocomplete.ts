// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/autocomplete"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import type { NativeText, NestedTextField } from "../Controlled.ts"
import { controlled } from "../Controlled.ts"

const AutocompleteValueSchema = Schema.String

const AutocompleteOpenSchema = Schema.Boolean

const AutocompleteElement = Html.customElement({
  tag: "ui-autocomplete",
  properties: {
    value: AutocompleteValueSchema,
    open: AutocompleteOpenSchema
  },
  events: {
    /** Runs when the text wants to change: typing, choosing a suggestion, a Clear part, a form reset or a controller. `event.preventDefault()` keeps it as it was. */
    "valuechange": change(AutocompleteValueSchema),
    /** Runs when the suggestions want to open or close. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "openchange": change(AutocompleteOpenSchema),
    /** Runs once the suggestions have finished opening or closing, after any animation. */
    "openchangecomplete": Schema.Unknown,
    /** Runs with the text when Enter is pressed with no suggestion highlighted, or after choosing one with `submitOnSelect`. The surrounding form submits next, unless the event's `preventDefault()` is called. */
    "submit": Schema.Unknown,
    /** Runs when the highlight moves, with the suggestion's index among the visible ones, so a virtualized list can scroll to it. */
    "highlight": Schema.Unknown,
    /** Runs when the highlight or scrolling reaches the last suggestion, so the next page can load, like `createAsyncOptions`'s `loadMore`. Not again for the same suggestions, unless the last load failed. */
    "loadmore": Schema.Unknown,
    /** Runs when `dismissible` refused a dismissal made on purpose: Escape, an outside press, back or a swipe. Focus or the window leaving is refused without it. Ask "Discard changes?" here. */
    "dismissattempt": Schema.Unknown
  }
})

/**
 * Suggest text while someone types, without limiting what they can enter.
 *
 * @stability experimental
 */
export const Autocomplete = Object.assign(AutocompleteElement, {
  /**
   * Binds `value` to the Model: `Autocomplete(h).pipe(Autocomplete.value(model.x, (x) => Msg.Changed({ x })))`. For an `update` that can refuse text: it moves the caret to the end after each edit, which `Autocomplete.text` doesn't.
   *
   * @stability experimental
   */
  value: controlled<
    "value",
    "valuechange",
    typeof AutocompleteValueSchema.Type
  >("value", "valuechange"),

  /**
   * Binds `open` to the Model: `Autocomplete(h).pipe(Autocomplete.open(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  open: controlled<"open", "openchange", typeof AutocompleteOpenSchema.Type>(
    "open",
    "openchange"
  ),

  /**
   * The text the Model owns, with its own <input>: `Autocomplete.text(h, { input: h.input, value, onChange, children: (input) => [AutocompleteInput(h)(input), ...] })`. For an `update` that accepts every text: edits aren't canceled, so the caret stays where the person typed and the suggestions open. If `update` refuses text, use `Autocomplete.value`.
   *
   * @stability experimental
   */
  text: <Msg, N extends NativeText<Msg>>(
    h: Html.H<Msg>,
    field: NestedTextField<Msg, N>
  ) =>
    AutocompleteElement(h)
      .prop("value", field.value)
      .on(
        "valuechange",
        ({ reason, source, value }) => field.onChange(value, { reason, source })
      )
      .children(...field.children(field.input.value(field.value)))
})

/**
 * Part of `<ui-autocomplete>`.
 *
 * @stability experimental
 */
export const AutocompleteLabel = Html.customElement({
  tag: "ui-autocomplete-label"
})

/**
 * Wrappers, so the field stays a real input and the buttons real buttons.
 *
 * @stability experimental
 */
export const AutocompleteInput = Html.customElement({
  tag: "ui-autocomplete-input"
})

/**
 * Part of `<ui-autocomplete>`.
 *
 * @stability experimental
 */
export const AutocompleteTrigger = Html.customElement({
  tag: "ui-autocomplete-trigger"
})

/**
 * Part of `<ui-autocomplete>`.
 *
 * @stability experimental
 */
export const AutocompleteClear = Html.customElement({
  tag: "ui-autocomplete-clear"
})

/**
 * Part of `<ui-autocomplete>`.
 *
 * @stability experimental
 */
export const AutocompleteContent = Html.customElement({
  tag: "ui-autocomplete-content"
})

/**
 * Part of `<ui-autocomplete>`.
 *
 * @stability experimental
 */
export const AutocompleteList = Html.customElement({
  tag: "ui-autocomplete-list"
})

/**
 * Part of `<ui-autocomplete>`.
 *
 * @stability experimental
 */
export const AutocompleteItem = Html.customElement({
  tag: "ui-autocomplete-item"
})

/**
 * Its text, with what the field's text matched in <mark>. It holds text only.
 *
 * @stability experimental
 */
export const AutocompleteItemText = Html.customElement({
  tag: "ui-autocomplete-item-text"
})

/**
 * An icon inside a suggestion. Screen readers and filtering skip it.
 *
 * @stability experimental
 */
export const AutocompleteItemIcon = Html.customElement({
  tag: "ui-autocomplete-item-icon"
})

/**
 * Part of `<ui-autocomplete>`.
 *
 * @stability experimental
 */
export const AutocompleteGroup = Html.customElement({
  tag: "ui-autocomplete-group"
})

/**
 * Part of `<ui-autocomplete>`.
 *
 * @stability experimental
 */
export const AutocompleteGroupLabel = Html.customElement({
  tag: "ui-autocomplete-group-label"
})

/**
 * Part of `<ui-autocomplete>`.
 *
 * @stability experimental
 */
export const AutocompleteSeparator = Html.customElement({
  tag: "ui-autocomplete-separator"
})

/**
 * Part of `<ui-autocomplete>`.
 *
 * @stability experimental
 */
export const AutocompleteEmpty = Html.customElement({
  tag: "ui-autocomplete-empty"
})

/**
 * Part of `<ui-autocomplete>`.
 *
 * @stability experimental
 */
export const AutocompleteStatus = Html.customElement({
  tag: "ui-autocomplete-status"
})

/**
 * Part of `<ui-autocomplete>`.
 *
 * @stability experimental
 */
export const AutocompleteArrow = Html.customElement({
  tag: "ui-autocomplete-arrow"
})
