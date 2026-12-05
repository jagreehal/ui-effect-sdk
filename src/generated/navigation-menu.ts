// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/navigation-menu"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const NavigationMenuValueSchema = Schema.NullOr(Schema.String)

const NavigationMenuElement = Html.customElement({
  tag: "ui-navigation-menu",
  properties: {
    value: NavigationMenuValueSchema
  },
  events: {
    /** Runs when an item wants to open or the open one to close. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "valuechange": change(NavigationMenuValueSchema),
    /** Runs once the menu has finished opening or closing, after any animation. Switching items doesn't count. */
    "openchangecomplete": Schema.Unknown
  }
})

/**
 * Groups site links into panels that open from a row of triggers.
 *
 * @stability experimental
 */
export const NavigationMenu = Object.assign(NavigationMenuElement, {
  /**
   * Binds `value` to the Model: `NavigationMenu(h).pipe(NavigationMenu.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<
    "value",
    "valuechange",
    typeof NavigationMenuValueSchema.Type
  >("value", "valuechange")
})

/**
 * Part of `<ui-navigation-menu>`.
 *
 * @stability experimental
 */
export const NavigationMenuList = Html.customElement({
  tag: "ui-navigation-menu-list"
})

/**
 * Part of `<ui-navigation-menu>`.
 *
 * @stability experimental
 */
export const NavigationMenuItem = Html.customElement({
  tag: "ui-navigation-menu-item"
})

/**
 * A wrapper, so the trigger stays a real button.
 *
 * @stability experimental
 */
export const NavigationMenuTrigger = Html.customElement({
  tag: "ui-navigation-menu-trigger"
})

/**
 * A block, so a closed content kept findable has a box for `hidden="until-found"` to hide; an inline one would show its links. Not shown, it's always `hidden`, which wins over any display.
 *
 * @stability experimental
 */
export const NavigationMenuContent = Html.customElement({
  tag: "ui-navigation-menu-content"
})

/**
 * A wrapper, so the link stays a real link, or any element with as-child.
 *
 * @stability experimental
 */
export const NavigationMenuLink = Html.customElement({
  tag: "ui-navigation-menu-link"
})

/**
 * An icon inside a link. Screen readers skip it.
 *
 * @stability experimental
 */
export const NavigationMenuLinkIcon = Html.customElement({
  tag: "ui-navigation-menu-link-icon"
})

/**
 * Part of `<ui-navigation-menu>`.
 *
 * @stability experimental
 */
export const NavigationMenuViewport = Html.customElement({
  tag: "ui-navigation-menu-viewport"
})

/**
 * Part of `<ui-navigation-menu>`.
 *
 * @stability experimental
 */
export const NavigationMenuIndicator = Html.customElement({
  tag: "ui-navigation-menu-indicator"
})
