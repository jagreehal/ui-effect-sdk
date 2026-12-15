// Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/toast"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"

/**
 * <ui-toast-region> shows a toaster's toasts. Place it once. Without children it renders each toast from its data. With a <template> holding a <ui-toast>, it clones that for each toast, and parts without content of their own show the toast's. An empty close button shows the toast's cancel, and hides without one: <ui-toast-region side="bottom" align="end"> <template> <ui-toast class="toast"> <ui-toast-title></ui-toast-title> <ui-toast-description></ui-toast-description> <ui-toast-action><button></button></ui-toast-action> <ui-toast-close><button></button></ui-toast-close> </ui-toast> </template> </ui-toast-region>
 *
 * @stability experimental
 */
export const ToastRegion = Html.customElement({ tag: "ui-toast-region" })

/**
 * Part of `<ui-toast-region>`.
 *
 * @stability experimental
 */
export const Toast = Html.customElement({ tag: "ui-toast" })

/**
 * Part of `<ui-toast-region>`.
 *
 * @stability experimental
 */
export const ToastTitle = Html.customElement({ tag: "ui-toast-title" })

/**
 * Part of `<ui-toast-region>`.
 *
 * @stability experimental
 */
export const ToastDescription = Html.customElement({
  tag: "ui-toast-description"
})

/**
 * A bar that runs out with the toast's timer. Animate it over `--toast-duration`. Hidden for a toast that stays until it's dismissed.
 *
 * @stability experimental
 */
export const ToastProgress = Html.customElement({ tag: "ui-toast-progress" })

/**
 * Runs the toast's action. Without one, an `action` attribute fires a cancelable `action` event; pass a Promise to `event.detail.waitUntil()` to keep the toast open, and the button pending, until it settles.
 *
 * @stability experimental
 */
export const ToastAction = Html.customElement({
  tag: "ui-toast-action",
  events: {
    /** Runs when it's pressed, instead of the toast's own `action.onAction`. A returned Promise marks it pending. `event.detail.source` says how it was pressed, for changes made after an `await`. */
    "action": Schema.Unknown
  }
})

/**
 * Closes the toast. With an `action` attribute, fires `action` first, like the action part.
 *
 * @stability experimental
 */
export const ToastClose = Html.customElement({
  tag: "ui-toast-close",
  events: {
    /** Runs before the toast closes. A returned Promise keeps it open and the button pending until it settles. `event.detail.source` says how it was pressed, for changes made after an `await`. */
    "action": Schema.Unknown
  }
})
