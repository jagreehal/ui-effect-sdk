// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/drawer"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled, decoded } from "../Controlled.ts"

const DrawerOpenSchema = Schema.Boolean

const DrawerElement = Html.customElement({
  tag: "ui-drawer",
  properties: {
    open: DrawerOpenSchema,
    snapPoint: Schema.Unknown
  },
  events: {
    /** Runs once the dialog has finished opening or closing, after any animation. */
    "openchangecomplete": Schema.Unknown,
    /** Runs when the drawer wants to open or close. `event.detail.reason` says why, `"swipe"` included, `event.preventDefault()` stops it, and `event.detail.returnValue` carries what closed it. */
    "openchange": change(DrawerOpenSchema),
    /** Runs when the payload the content shows changes: a trigger with another payload opens the drawer, or takes a non-modal drawer over while it's open, which fires no `openchange`, and so does a controller's `open({ payload })` on the open drawer. `event.preventDefault()` keeps the previous payload. */
    "payloadchange": change(Schema.Unknown),
    /** Runs when a dismissal was refused because `dismissible` is false, including a swipe. The drawer resists and springs back. Ask "Discard changes?" here. */
    "dismissattempt": Schema.Unknown,
    /** Runs when the drawer moves to another snap point. `event.detail.reason` says why: a swipe, the handle, the keyboard, a resize or the controller. */
    "snappointchange": change(Schema.Unknown)
  }
})

/**
 * A sheet you can open, drag, and resize from an edge of the screen.
 *
 * @stability experimental
 */
export const Drawer = Object.assign(DrawerElement, {
  /**
   * Binds `open` to the Model: `Drawer(h).pipe(Drawer.open(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  open: controlled<"open", "openchange", typeof DrawerOpenSchema.Type>(
    "open",
    "openchange"
  ),

  /**
   * Binds `snapPoint` to the Model; `schema` decodes what <Drawer> sends.
   *
   * @stability experimental
   */
  snapPoint: decoded("snapPoint", "snappointchange")
})

/**
 * With `for="drawer-id"`, it opens that drawer from anywhere on the page.
 *
 * @stability experimental
 */
export const DrawerTrigger = Html.customElement({ tag: "ui-drawer-trigger" })

/**
 * Part of `<ui-drawer>`.
 *
 * @stability experimental
 */
export const DrawerClose = Html.customElement({
  tag: "ui-drawer-close",
  events: {
    /** Runs when the part is pressed, before the dialog closes. A returned Promise keeps the dialog open while it runs: the part gets `data-pending`, `aria-busy` and `aria-disabled`, screen readers hear the dialog's `pendingAnnouncement` after a second, and nothing but the controller closes the dialog. It closes with reason `"action"` once the Promise resolves. A rejection keeps it open and puts the reason in the part's `error` state until the next press, or until the dialog opens again. `event.detail.source` says how the part was pressed, for changes made after an `await`. */
    "action": Schema.Unknown
  }
})

/**
 * Part of `<ui-drawer>`.
 *
 * @stability experimental
 */
export const DrawerShortcut = Html.customElement({ tag: "ui-drawer-shortcut" })

/**
 * Part of `<ui-drawer>`.
 *
 * @stability experimental
 */
export const DrawerBackdrop = Html.customElement({ tag: "ui-drawer-backdrop" })

/**
 * Part of `<ui-drawer>`.
 *
 * @stability experimental
 */
export const DrawerViewport = Html.customElement({ tag: "ui-drawer-viewport" })

/**
 * Part of `<ui-drawer>`.
 *
 * @stability experimental
 */
export const DrawerContent = Html.customElement({ tag: "ui-drawer-content" })

/**
 * The grabber wraps a button, like a trigger. Name the button, like aria-label="Resize".
 *
 * @stability experimental
 */
export const DrawerHandle = Html.customElement({ tag: "ui-drawer-handle" })

/**
 * With `for="drawer-id"`, an element anywhere, like the page's shell, follows the drawer.
 *
 * @stability experimental
 */
export const DrawerOutlet = Html.customElement({ tag: "ui-drawer-outlet" })

/**
 * Part of `<ui-drawer>`.
 *
 * @stability experimental
 */
export const DrawerTitle = Html.customElement({ tag: "ui-drawer-title" })

/**
 * Part of `<ui-drawer>`.
 *
 * @stability experimental
 */
export const DrawerDescription = Html.customElement({
  tag: "ui-drawer-description"
})
