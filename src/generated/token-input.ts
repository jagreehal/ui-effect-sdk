// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/token-input"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { decoded } from "../Controlled.ts"

const TokenInputElement = Html.customElement({
  tag: "ui-token-input",
  properties: {
    value: Schema.Unknown
  },
  events: {
    /** Runs when typing, pasting, a menu, undo or a controller wants to change the value. `event.detail.reason` says why, `event.detail.removed` lists removed tokens, and `event.preventDefault()` stops it. */
    "valuechange": change(Schema.Unknown)
  }
})

/**
 * Mix editable text with tokens for files, people, tags, and other references.
 *
 * @stability experimental
 */
export const TokenInput = Object.assign(TokenInputElement, {
  /**
   * Binds `value` to the Model; `schema` decodes what <TokenInput> sends.
   *
   * @stability experimental
   */
  value: decoded("value", "valuechange")
})

/**
 * Part of `<ui-token-input>`.
 *
 * @stability experimental
 */
export const TokenInputEditor = Html.customElement({
  tag: "ui-token-input-editor"
})

/**
 * Part of `<ui-token-input>`.
 *
 * @stability experimental
 */
export const TokenInputToken = Html.customElement({
  tag: "ui-token-input-token"
})

/**
 * Part of `<ui-token-input>`.
 *
 * @stability experimental
 */
export const TokenInputTokenRemove = Html.customElement({
  tag: "ui-token-input-token-remove"
})
