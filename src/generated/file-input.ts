// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/file-input"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { decoded } from "../Controlled.ts"

const FileInputElement = Html.customElement({
  tag: "ui-file-input",
  properties: {
    value: Schema.Unknown
  },
  events: {
    /** Runs when files are added or removed, with what changed in the details. `event.preventDefault()` stops it. */
    "valuechange": change(Schema.Unknown),
    /** Runs when files fail the checks, after `valuechange`, with every reason each failed, even when none were accepted. */
    "reject": change(Schema.Unknown)
  }
})

/**
 * Choose, drop, or paste files, validate them, and submit them with a form.
 *
 * @stability experimental
 */
export const FileInput = Object.assign(FileInputElement, {
  /**
   * Binds `value` to the Model; `schema` decodes what <FileInput> sends.
   *
   * @stability experimental
   */
  value: decoded("value", "valuechange")
})

/**
 * Wraps your own <button>, so it keeps its native behavior.
 *
 * @stability experimental
 */
export const FileInputTrigger = Html.customElement({
  tag: "ui-file-input-trigger"
})

/**
 * `paste-target` is "document" or a CSS selector. The property also takes an element or a function that returns one.
 *
 * @stability experimental
 */
export const FileInputDropzone = Html.customElement({
  tag: "ui-file-input-dropzone"
})

/**
 * Part of `<ui-file-input>`.
 *
 * @stability experimental
 */
export const FileInputList = Html.customElement({ tag: "ui-file-input-list" })

/**
 * Part of `<ui-file-input>`.
 *
 * @stability experimental
 */
export const FileInputItem = Html.customElement({ tag: "ui-file-input-item" })

/**
 * Part of `<ui-file-input>`.
 *
 * @stability experimental
 */
export const FileInputItemRemove = Html.customElement({
  tag: "ui-file-input-item-remove"
})
