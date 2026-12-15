// Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/menu"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const MenuOpenSchema = Schema.Boolean

const MenuElement = Html.customElement({
  tag: "ui-menu",
  properties: {
    open: MenuOpenSchema
  },
  events: {
    /** Runs when the menu wants to open or close. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "openchange": change(MenuOpenSchema),
    /** Runs once the menu has finished opening or closing, after any animation. */
    "openchangecomplete": Schema.Unknown,
    /** Runs when the payload the content shows changes: a trigger or context area with another payload opens the menu, or takes the open menu over, which fires no `openchange`, and so does a controller's `open({ payload })` on the open menu. `event.preventDefault()` keeps the previous payload. */
    "payloadchange": change(Schema.Unknown),
    /** Runs for every plain item, including items in submenus, with the item's value. Return a Promise to mark the item pending until it settles: it gets `data-pending`, `aria-busy` and `aria-disabled`, the menu stays open, and choosing it again waits. It closes once the Promise resolves, and a rejection keeps it open with the reason in the item's `error` state until the next try. */
    "action": Schema.Unknown,
    /** Runs when `dismissible` refused a dismissal made on purpose: Escape, an outside press, back or a swipe. Focus or the window leaving is refused without it. Ask "Discard changes?" here. */
    "dismissattempt": Schema.Unknown
  }
})

/**
 * Choose actions and settings from a button or a context menu.
 *
 * @stability experimental
 */
export const Menu = Object.assign(MenuElement, {
  /**
   * Binds `open` to the Model: `Menu(h).pipe(Menu.open(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  open: controlled<"open", "openchange", typeof MenuOpenSchema.Type>(
    "open",
    "openchange"
  )
})

const MenuSubOpenSchema = Schema.Boolean

const MenuSubElement = Html.customElement({
  tag: "ui-menu-sub",
  properties: {
    open: MenuSubOpenSchema
  },
  events: {
    /** Runs when the menu wants to open or close. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "openchange": change(MenuSubOpenSchema),
    /** Runs once the menu has finished opening or closing, after any animation. */
    "openchangecomplete": Schema.Unknown,
    /** Runs when the payload the content shows changes: a trigger or context area with another payload opens the menu, or takes the open menu over, which fires no `openchange`, and so does a controller's `open({ payload })` on the open menu. `event.preventDefault()` keeps the previous payload. */
    "payloadchange": change(Schema.Unknown),
    /** Runs for every plain item, including items in submenus, with the item's value. Return a Promise to mark the item pending until it settles: it gets `data-pending`, `aria-busy` and `aria-disabled`, the menu stays open, and choosing it again waits. It closes once the Promise resolves, and a rejection keeps it open with the reason in the item's `error` state until the next try. */
    "action": Schema.Unknown,
    /** Runs when any checkbox item in the menu or its submenus toggles, with the item's value in `event.detail.value`. Made for data menus. */
    "checkedchange": change(Schema.Boolean),
    /** Runs when any radio group in the menu or its submenus changes, with the group in `event.detail.group`. Made for data menus. */
    "valuechange": change(Schema.String),
    /** Runs when `dismissible` refused a dismissal made on purpose: Escape, an outside press, back or a swipe. Focus or the window leaving is refused without it. Ask "Discard changes?" here. */
    "dismissattempt": Schema.Unknown
  }
})

/**
 * A submenu inside the menu: its <ui-menu-sub-trigger> is an item that opens its <ui-menu-sub-content> beside it.
 *
 * @stability experimental
 */
export const MenuSub = Object.assign(MenuSubElement, {
  /**
   * Binds `open` to the Model: `MenuSub(h).pipe(MenuSub.open(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  open: controlled<"open", "openchange", typeof MenuSubOpenSchema.Type>(
    "open",
    "openchange"
  )
})

/**
 * A wrapper, so the trigger stays a real button with its built-in behavior. With `for="menu-id"`, it opens that menu from anywhere on the page.
 *
 * @stability experimental
 */
export const MenuTrigger = Html.customElement({ tag: "ui-menu-trigger" })

/**
 * An area that opens the menu at the pointer on a right-click or a long press, and on Shift+F10.
 *
 * @stability experimental
 */
export const MenuContextTrigger = Html.customElement({
  tag: "ui-menu-context-trigger"
})

/**
 * Part of `<ui-menu>` or `<ui-menu-sub>`.
 *
 * @stability experimental
 */
export const MenuContent = Html.customElement({ tag: "ui-menu-content" })

/**
 * Part of `<ui-menu>` or `<ui-menu-sub>`.
 *
 * @stability experimental
 */
export const MenuSubContent = Html.customElement({ tag: "ui-menu-sub-content" })

/**
 * Part of `<ui-menu>` or `<ui-menu-sub>`.
 *
 * @stability experimental
 */
export const MenuSubTrigger = Html.customElement({ tag: "ui-menu-sub-trigger" })

/**
 * Part of `<ui-menu>` or `<ui-menu-sub>`.
 *
 * @stability experimental
 */
export const MenuItem = Html.customElement({
  tag: "ui-menu-item",
  events: {
    /** Runs when the item is selected, by pointer or keyboard, with the event that selected it, or a new `select` Event when no DOM event did. Call `event.preventDefault()` to keep the menu open and skip `action`. Return a Promise to mark the item pending until it settles, like `action`. `event.detail.source` says how it was chosen, like `"agent"`. */
    "select": Schema.Unknown
  }
})

const MenuCheckboxItemCheckedSchema = Schema.Boolean

const MenuCheckboxItemElement = Html.customElement({
  tag: "ui-menu-checkbox-item",
  properties: {
    checked: MenuCheckboxItemCheckedSchema
  },
  events: {
    /** Runs when the item wants to toggle. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "checkedchange": change(MenuCheckboxItemCheckedSchema)
  }
})

/**
 * Part of `<ui-menu>` or `<ui-menu-sub>`.
 *
 * @stability experimental
 */
export const MenuCheckboxItem = Object.assign(MenuCheckboxItemElement, {
  /**
   * Binds `checked` to the Model: `MenuCheckboxItem(h).pipe(MenuCheckboxItem.checked(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  checked: controlled<
    "checked",
    "checkedchange",
    typeof MenuCheckboxItemCheckedSchema.Type
  >("checked", "checkedchange")
})

const MenuRadioGroupValueSchema = Schema.String

const MenuRadioGroupElement = Html.customElement({
  tag: "ui-menu-radio-group",
  properties: {
    value: MenuRadioGroupValueSchema
  },
  events: {
    /** Runs when the selection wants to change. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "valuechange": change(MenuRadioGroupValueSchema)
  }
})

/**
 * Part of `<ui-menu>` or `<ui-menu-sub>`.
 *
 * @stability experimental
 */
export const MenuRadioGroup = Object.assign(MenuRadioGroupElement, {
  /**
   * Binds `value` to the Model: `MenuRadioGroup(h).pipe(MenuRadioGroup.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<
    "value",
    "valuechange",
    typeof MenuRadioGroupValueSchema.Type
  >("value", "valuechange")
})

/**
 * Part of `<ui-menu>` or `<ui-menu-sub>`.
 *
 * @stability experimental
 */
export const MenuRadioItem = Html.customElement({ tag: "ui-menu-radio-item" })

/**
 * The check or dot inside a checkbox or radio item.
 *
 * @stability experimental
 */
export const MenuItemIndicator = Html.customElement({
  tag: "ui-menu-item-indicator"
})

/**
 * Part of `<ui-menu>` or `<ui-menu-sub>`.
 *
 * @stability experimental
 */
export const MenuGroup = Html.customElement({ tag: "ui-menu-group" })

/**
 * Part of `<ui-menu>` or `<ui-menu-sub>`.
 *
 * @stability experimental
 */
export const MenuGroupLabel = Html.customElement({ tag: "ui-menu-group-label" })

/**
 * Part of `<ui-menu>` or `<ui-menu-sub>`.
 *
 * @stability experimental
 */
export const MenuSeparator = Html.customElement({ tag: "ui-menu-separator" })

/**
 * Part of `<ui-menu>` or `<ui-menu-sub>`.
 *
 * @stability experimental
 */
export const MenuShortcut = Html.customElement({ tag: "ui-menu-shortcut" })

/**
 * An icon inside an item. Screen readers and typeahead skip it.
 *
 * @stability experimental
 */
export const MenuItemIcon = Html.customElement({ tag: "ui-menu-item-icon" })

/**
 * Part of `<ui-menu>` or `<ui-menu-sub>`.
 *
 * @stability experimental
 */
export const MenuArrow = Html.customElement({ tag: "ui-menu-arrow" })
