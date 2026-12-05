// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/field"`.
import { Html } from "effect/ui/html"

/**
 * Connect a form control to its label, description, and validation errors.
 *
 * @stability experimental
 */
export const Field = Html.customElement({ tag: "ui-field" })

/**
 * Outside any field, a label is plain. With as-child on a native <label>, it labels the control inside it, like a card around a whole field.
 *
 * @stability experimental
 */
export const FieldLabel = Html.customElement({ tag: "ui-field-label" })

/**
 * Describes the nearest field, or the whole field set when no field is closer.
 *
 * @stability experimental
 */
export const FieldDescription = Html.customElement({
  tag: "ui-field-description"
})

/**
 * Part of `<ui-field>`.
 *
 * @stability experimental
 */
export const FieldError = Html.customElement({ tag: "ui-field-error" })

/**
 * Wraps a native <fieldset> and its <legend>, so `disabled` disables every control inside it the way the browser does.
 *
 * @stability experimental
 */
export const FieldSet = Html.customElement({ tag: "ui-field-set" })

/**
 * Part of `<ui-field-set>`.
 *
 * @stability experimental
 */
export const FieldLegend = Html.customElement({ tag: "ui-field-legend" })

/**
 * <ui-field> ties the control inside it to its label and messages. The control can be any form control: a native input, or <ui-checkbox> and the others.
 *
 * @stability experimental
 */
export const FieldGroup = Html.customElement({ tag: "ui-field-group" })
