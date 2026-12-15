// Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/dialog"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const DialogOpenSchema = Schema.Boolean

const DialogElement = Html.customElement({
  tag: "ui-dialog",
  properties: {
    open: DialogOpenSchema
  },
  events: {
    /** Runs once the dialog has finished opening or closing, after any animation. */
    "openchangecomplete": Schema.Unknown,
    /** Runs when a dismissal was refused, because `dismissible` is false, an outside press doesn't close it, or a Close part's action is running. Ask "Discard changes?" here. */
    "dismissattempt": Schema.Unknown,
    /** Runs when the dialog wants to open or close. `event.detail.reason` says why, `event.preventDefault()` stops it, and `event.detail.returnValue` carries what closed it. */
    "openchange": change(DialogOpenSchema),
    /** Runs when the payload the content shows changes: a trigger with another payload opens the dialog, or takes a non-modal dialog over while it's open, which fires no `openchange`, and so does a controller's `open({ payload })` on the open dialog. `event.preventDefault()` keeps the previous payload. */
    "payloadchange": change(Schema.Unknown)
  }
})

/**
 * Open a focused task over the page.
 *
 * @stability experimental
 */
export const Dialog = Object.assign(DialogElement, {
  /**
   * Binds `open` to the Model: `Dialog(h).pipe(Dialog.open(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  open: controlled<"open", "openchange", typeof DialogOpenSchema.Type>(
    "open",
    "openchange"
  )
})

/**
 * Around the content, it goes into the top layer in its stead. One a sheet made for itself isn't the author's.
 *
 * @stability experimental
 */
export const DialogViewport = Html.customElement({ tag: "ui-dialog-viewport" })

/**
 * With `for="dialog-id"`, it opens that dialog from anywhere on the page.
 *
 * @stability experimental
 */
export const DialogTrigger = Html.customElement({ tag: "ui-dialog-trigger" })

/**
 * With an `action` attribute, pressing it fires a cancelable `action` event. Pass a Promise to `event.detail.waitUntil()` to keep the dialog open, and the part pending, until it settles.
 *
 * @stability experimental
 */
export const DialogClose = Html.customElement({
  tag: "ui-dialog-close",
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
export const DialogShortcut = Html.customElement({ tag: "ui-dialog-shortcut" })

/**
 * Part of `<ui-dialog>`.
 *
 * @stability experimental
 */
export const DialogBackdrop = Html.customElement({ tag: "ui-dialog-backdrop" })

/**
 * Part of `<ui-dialog>`.
 *
 * @stability experimental
 */
export const DialogContent = Html.customElement({ tag: "ui-dialog-content" })

/**
 * Part of `<ui-dialog>`.
 *
 * @stability experimental
 */
export const DialogTitle = Html.customElement({ tag: "ui-dialog-title" })

/**
 * Part of `<ui-dialog>`.
 *
 * @stability experimental
 */
export const DialogDescription = Html.customElement({
  tag: "ui-dialog-description"
})
