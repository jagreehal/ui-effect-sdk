---
title: Navigation Menu
description: "Groups site links into panels that open from a row of triggers."
---

# Navigation Menu

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/navigation-menu" // registers the elements
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkIcon,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport
} from "ui-effect-sdk/navigation-menu"
```

Groups site links into panels that open from a row of triggers.

Use the following composition to build a `ui-navigation-menu`:

```text
ui-navigation-menu
├── ui-navigation-menu-list
│   ├── ui-navigation-menu-item
│   │   ├── ui-navigation-menu-trigger
│   │   │   └── button
│   │   └── ui-navigation-menu-content
│   │       └── ui-navigation-menu-link
│   │           └── a
│   └── ui-navigation-menu-item
│       ├── ui-navigation-menu-trigger
│       │   └── button
│       └── ui-navigation-menu-content
│           └── ui-navigation-menu-link
│               └── a
└── ui-navigation-menu-viewport
```

The trigger and the link wrap your own `<button>` and `<a>`, so they stay a real button and a real link. The list and its items take the `list` and `listitem` roles.

Give the navigation an `aria-label`. Each item holds a trigger and its panel, or a plain link. This follows the [disclosure navigation pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/): buttons show groups of ordinary links. Use a Menu for actions instead.

The viewport holds the open panel and follows its size and position. Size it with `--viewport-width` and `--viewport-height` and clip its overflow when you use one; [Contents in the Viewport](#contents-in-the-viewport) explains the geometry. You can also [leave the viewport out](#without-a-viewport) and position each panel separately.

## Bindings

| Binding                   | Element                          | Controlled by the Model                                |
| ------------------------- | -------------------------------- | ------------------------------------------------------ |
| `NavigationMenu`          | `<ui-navigation-menu>`           | `NavigationMenu.value`: `Schema.NullOr(Schema.String)` |
| `NavigationMenuList`      | `<ui-navigation-menu-list>`      | –                                                      |
| `NavigationMenuItem`      | `<ui-navigation-menu-item>`      | –                                                      |
| `NavigationMenuTrigger`   | `<ui-navigation-menu-trigger>`   | –                                                      |
| `NavigationMenuContent`   | `<ui-navigation-menu-content>`   | –                                                      |
| `NavigationMenuLink`      | `<ui-navigation-menu-link>`      | –                                                      |
| `NavigationMenuLinkIcon`  | `<ui-navigation-menu-link-icon>` | –                                                      |
| `NavigationMenuViewport`  | `<ui-navigation-menu-viewport>`  | –                                                      |
| `NavigationMenuIndicator` | `<ui-navigation-menu-indicator>` | –                                                      |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-navigation-menu` (`[data-slot="navigation-menu"]`): `data-orientation` (Which arrow keys move between the items, and where panels open), `data-nested` (Present on a menu inside another menu's content).
- `ui-navigation-menu-list` (`[data-slot="navigation-menu-list"]`): `data-orientation` (Which arrow keys move between the items, and where panels open), `data-has-icons` (Present while any link inside holds an icon part, so items without one can line up).
- `ui-navigation-menu-item` (`[data-slot="navigation-menu-item"]`): `data-closed` (Present while the item's panel is closed, including while it animates out), `data-open` (Present while the item's panel is open).
- `ui-navigation-menu-trigger > button` (`[data-slot="navigation-menu-trigger"]`): `data-closed` (Present while the item's panel is closed, including while it animates out), `data-disabled` (Present when the trigger is disabled), `data-open` (Present while the item's panel is open).
- `ui-navigation-menu-content` (`[data-slot="navigation-menu-content"]`): `data-orientation` (Which arrow keys move between the items, and where panels open), `data-closed` (Present while the item's panel is closed, including while it animates out), `data-open` (Present while the item's panel is open), `data-starting-style` (Present for the first frame. Style the state you animate from), `data-ending-style` (Present while it animates out. Style the state you animate to), `data-motion` (Which way the content moves while another item takes over. Order is logical, so in right-to-left layouts the end is on the left), `data-side` (Where the viewport, or a content without one, ended up after flipping away from edges), `data-align` (How it lines up with the trigger).
- `ui-navigation-menu-link > a` (`[data-slot="navigation-menu-link"]`): `data-has-icon` (Present on a link while it holds an icon part).
- `ui-navigation-menu-link-icon` (`[data-slot="navigation-menu-link-icon"]`): `data-mirror` (Present on an icon that flips in right-to-left text, with `mirror`).
- `ui-navigation-menu-viewport` (`[data-slot="navigation-menu-viewport"]`): `data-orientation` (Which arrow keys move between the items, and where panels open), `data-closed` (Present while every panel is closed, including while it animates out), `data-open` (Present while a panel is open), `data-starting-style` (Present for the first frame. Style the state you animate from), `data-ending-style` (Present while it animates out. Style the state you animate to), `data-side` (Where the viewport, or a content without one, ended up after flipping away from edges), `data-align` (How it lines up with the trigger).
- `ui-navigation-menu-indicator` (`[data-slot="navigation-menu-indicator"]`): `data-orientation` (Which arrow keys move between the items, and where panels open), `data-closed` (Present while every panel is closed), `data-open` (Present while a panel is open, so it sits under a trigger), `data-visible` (Present while there's a trigger or a current page's link to sit under).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                          | Attribute            | Type                                                                                           | Default        | What it does                                                                                                                                              |
| -------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-navigation-menu>`           | `container`          | `string`                                                                                       |                | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                              |
|                                  | `delay`              | `number`                                                                                       | `50`           | Milliseconds the pointer rests on a trigger before its panel opens.                                                                                       |
|                                  | `close-delay`        | `number`                                                                                       | `50`           | Milliseconds before the open panel closes once the pointer leaves its trigger and the panel.                                                              |
|                                  | `open-on-hover`      | `boolean`                                                                                      | `true`         | Whether resting the pointer on a trigger opens its panel.                                                                                                 |
|                                  | `close-on-select`    | `boolean`                                                                                      | `true`         | Whether pressing a link closes the menu, like after a client-side route change.                                                                           |
|                                  | `orientation`        | `"horizontal" \| "vertical"`                                                                   | `"horizontal"` | Which arrow keys move between the top-level items, and the side panels open on: below a horizontal menu, beside a vertical one.                           |
|                                  | `debug`              | `boolean`                                                                                      |                | Logs every change to the console, with its reason and what caused it.                                                                                     |
| `<ui-navigation-menu-item>`      | `value`              | `string`                                                                                       |                | Identifies the item, for `value` and `valuechange`.                                                                                                       |
| `<ui-navigation-menu-trigger>`   | `disabled`           | `boolean`                                                                                      | `false`        | Stops the trigger from opening its panel.                                                                                                                 |
| `<ui-navigation-menu-content>`   | `side`               | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | `"bottom"`     | Which side of the anchor the popup opens on.                                                                                                              |
|                                  | `align`              | `"center" \| "start" \| "end"`                                                                 | `"start"`      | How the popup lines up with the anchor along that side.                                                                                                   |
|                                  | `side-offset`        | `number`                                                                                       | `4`            | Gap between the anchor and the popup, in pixels.                                                                                                          |
|                                  | `align-offset`       | `number`                                                                                       | `0`            | Shift along the anchor, in pixels.                                                                                                                        |
|                                  | `collision-padding`  | `number`                                                                                       | `8`            | Space to keep from the viewport edges, in pixels.                                                                                                         |
|                                  | `arrow-padding`      | `number`                                                                                       | `6`            | Space to keep between the arrow and the popup's corners, in pixels.                                                                                       |
|                                  | `anchor`             | `string`                                                                                       |                | Positions the popup against this instead of its trigger: an element, a CSS selector, a point like `{ x, y }`, or anything with `getBoundingClientRect()`. |
|                                  | `keep-mounted`       | `boolean`                                                                                      | `false`        | Whether the content stays in the page, hidden, while its item is closed, so crawlers and the server's HTML have it.                                       |
|                                  | `hidden-until-found` | `boolean`                                                                                      | `false`        | Whether closed content stays findable with `hidden="until-found"`, so find in page opens its item.                                                        |
| `<ui-navigation-menu-link>`      | `current`            | `boolean`                                                                                      | `false`        | Whether the link is the current page.                                                                                                                     |
|                                  | `close-on-select`    | `boolean`                                                                                      |                | Whether pressing the link closes the menu.                                                                                                                |
| `<ui-navigation-menu-link-icon>` | `mirror`             | `boolean`                                                                                      | `false`        | Flips the icon horizontally in right-to-left text, for icons that point a way, like arrows and chevrons.                                                  |
| `<ui-navigation-menu-viewport>`  | `side`               | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | `"bottom"`     | Which side of the anchor the popup opens on.                                                                                                              |
|                                  | `align`              | `"center" \| "start" \| "end"`                                                                 | `"start"`      | How the popup lines up with the anchor along that side.                                                                                                   |
|                                  | `side-offset`        | `number`                                                                                       | `4`            | Gap between the anchor and the popup, in pixels.                                                                                                          |
|                                  | `align-offset`       | `number`                                                                                       | `0`            | Shift along the anchor, in pixels.                                                                                                                        |
|                                  | `collision-padding`  | `number`                                                                                       | `8`            | Space to keep from the viewport edges, in pixels.                                                                                                         |
|                                  | `arrow-padding`      | `number`                                                                                       | `6`            | Space to keep between the arrow and the popup's corners, in pixels.                                                                                       |
|                                  | `anchor`             | `string`                                                                                       |                | Positions the popup against this instead of its trigger: an element, a CSS selector, a point like `{ x, y }`, or anything with `getBoundingClientRect()`. |
| `<ui-navigation-menu-indicator>` | `follow-hover`       | `boolean`                                                                                      |                | Whether it follows the top-level trigger or link under the pointer, and goes back to the open or current one when the pointer leaves the list.            |
