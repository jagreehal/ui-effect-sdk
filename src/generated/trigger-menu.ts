// Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/trigger-menu"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const TriggerMenuOpenSchema = Schema.Boolean

const TriggerMenuElement = Html.customElement({
  tag: "ui-trigger-menu",
  properties: {
    open: TriggerMenuOpenSchema
  },
  events: {
    /** Runs when the menu wants to open or close. `event.detail.reason` says why, `event.detail.trigger` which trigger, and `event.preventDefault()` stops it. */
    "openchange": change(TriggerMenuOpenSchema),
    /** Runs once the menu has finished opening or closing, after any animation. */
    "openchangecomplete": Schema.Unknown,
    /** Runs when the text after the trigger changes. Read-only: it's the editor's text. `event.detail.argument` names the argument being typed. */
    "querychange": change(Schema.String),
    /** Runs when an item, with every required argument, is chosen. The default insertion follows unless `event.detail.preventDefault()`. Return a Promise and a token is inserted at once as pending, updated with what it resolves to and removed if it rejects; the menu closes either way. */
    "itemselect": Schema.Unknown,
    /** Runs when the highlight moves, with the item's index among the visible items, so a virtualized list can scroll to it. */
    "highlight": Schema.Unknown,
    /** Runs when `dismissible` refused a dismissal made on purpose: Escape, an outside press, back or a swipe. Focus or the window leaving is refused without it. Ask "Discard changes?" here. */
    "dismissattempt": Schema.Unknown
  }
})

/**
 * "Opens suggestions at the caret when you type a trigger such as @, /, or #."
 *
 * @stability experimental
 */
export const TriggerMenu = Object.assign(TriggerMenuElement, {
  /**
   * Binds `open` to the Model: `TriggerMenu(h).pipe(TriggerMenu.open(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  open: controlled<"open", "openchange", typeof TriggerMenuOpenSchema.Type>(
    "open",
    "openchange"
  )
})

/**
 * A wrapper, so the field stays a real textarea or input.
 *
 * @stability experimental
 */
export const TriggerMenuInput = Html.customElement({
  tag: "ui-trigger-menu-input"
})

/**
 * Part of `<ui-trigger-menu>`.
 *
 * @stability experimental
 */
export const TriggerMenuContent = Html.customElement({
  tag: "ui-trigger-menu-content"
})

/**
 * Part of `<ui-trigger-menu>`.
 *
 * @stability experimental
 */
export const TriggerMenuList = Html.customElement({
  tag: "ui-trigger-menu-list"
})

/**
 * Part of `<ui-trigger-menu>`.
 *
 * @stability experimental
 */
export const TriggerMenuItem = Html.customElement({
  tag: "ui-trigger-menu-item"
})

/**
 * An icon inside a suggestion. Screen readers and filtering skip it.
 *
 * @stability experimental
 */
export const TriggerMenuItemIcon = Html.customElement({
  tag: "ui-trigger-menu-item-icon"
})

/**
 * Part of `<ui-trigger-menu>`.
 *
 * @stability experimental
 */
export const TriggerMenuGroup = Html.customElement({
  tag: "ui-trigger-menu-group"
})

/**
 * Part of `<ui-trigger-menu>`.
 *
 * @stability experimental
 */
export const TriggerMenuGroupLabel = Html.customElement({
  tag: "ui-trigger-menu-group-label"
})

/**
 * Part of `<ui-trigger-menu>`.
 *
 * @stability experimental
 */
export const TriggerMenuSeparator = Html.customElement({
  tag: "ui-trigger-menu-separator"
})

/**
 * Part of `<ui-trigger-menu>`.
 *
 * @stability experimental
 */
export const TriggerMenuEmpty = Html.customElement({
  tag: "ui-trigger-menu-empty"
})

/**
 * Without content, the status says the count and the keys.
 *
 * @stability experimental
 */
export const TriggerMenuStatus = Html.customElement({
  tag: "ui-trigger-menu-status"
})

/**
 * Without content, the hint shows the arguments to type.
 *
 * @stability experimental
 */
export const TriggerMenuHint = Html.customElement({
  tag: "ui-trigger-menu-hint"
})
