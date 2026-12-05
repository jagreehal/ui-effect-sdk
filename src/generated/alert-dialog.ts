// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/alert-dialog"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const AlertDialogOpenSchema = Schema.Boolean

const AlertDialogElement = Html.customElement({
  tag: "ui-alert-dialog",
  properties: {
    open: AlertDialogOpenSchema
  },
  events: {
    /** Runs once the dialog has finished opening or closing, after any animation. */
    "openchangecomplete": Schema.Unknown,
    /** Runs when a dismissal was refused, because `dismissible` is false, an outside press doesn't close it, or a Close part's action is running. Ask "Discard changes?" here. */
    "dismissattempt": Schema.Unknown,
    /** Runs when the alert dialog wants to open or close. `event.detail.reason` says why, `event.preventDefault()` stops it, and `event.detail.returnValue` is the `value` of the Close part that closed it. */
    "openchange": change(AlertDialogOpenSchema),
    /** Runs when a trigger or a controller with another payload opens the alert dialog, before `openchange`, or a controller's `open({ payload })` gives the open one another payload. `event.preventDefault()` keeps the previous payload. */
    "payloadchange": change(Schema.Unknown)
  }
})

/**
 * Ask someone to confirm an action before you continue.
 *
 * @stability experimental
 */
export const AlertDialog = Object.assign(AlertDialogElement, {
  /**
   * Binds `open` to the Model: `AlertDialog(h).pipe(AlertDialog.open(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  open: controlled<"open", "openchange", typeof AlertDialogOpenSchema.Type>(
    "open",
    "openchange"
  )
})

/**
 * With `for="dialog-id"`, it opens that dialog from anywhere on the page.
 *
 * @stability experimental
 */
export const AlertDialogTrigger = Html.customElement({
  tag: "ui-alert-dialog-trigger"
})

/**
 * With an `action` attribute, pressing it fires a cancelable `action` event. Pass a Promise to `event.detail.waitUntil()` to keep the dialog open, and the part pending, until it settles.
 *
 * @stability experimental
 */
export const AlertDialogClose = Html.customElement({
  tag: "ui-alert-dialog-close",
  events: {
    /** Runs when the part is pressed, before the dialog closes. A returned Promise keeps the dialog open while it runs: the part gets `data-pending`, `aria-busy` and `aria-disabled`, screen readers hear the dialog's `pendingAnnouncement` after a second, and nothing but the controller closes the dialog. It closes with reason `"action"` once the Promise resolves. A rejection keeps it open and puts the reason in the part's `error` state until the next press, or until the dialog opens again. `event.detail.source` says how the part was pressed, for changes made after an `await`. */
    "action": Schema.Unknown
  }
})

/**
 * Shows the shortcut of the trigger it's in, or its own `shortcut`, when it has no text of its own.
 *
 * @stability experimental
 */
export const AlertDialogShortcut = Html.customElement({
  tag: "ui-alert-dialog-shortcut"
})

/**
 * Part of `<ui-alert-dialog>`.
 *
 * @stability experimental
 */
export const AlertDialogBackdrop = Html.customElement({
  tag: "ui-alert-dialog-backdrop"
})

/**
 * Part of `<ui-alert-dialog>`.
 *
 * @stability experimental
 */
export const AlertDialogContent = Html.customElement({
  tag: "ui-alert-dialog-content"
})

/**
 * Part of `<ui-alert-dialog>`.
 *
 * @stability experimental
 */
export const AlertDialogTitle = Html.customElement({
  tag: "ui-alert-dialog-title"
})

/**
 * Part of `<ui-alert-dialog>`.
 *
 * @stability experimental
 */
export const AlertDialogDescription = Html.customElement({
  tag: "ui-alert-dialog-description"
})
