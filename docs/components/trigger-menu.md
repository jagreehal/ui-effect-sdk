---
title: Trigger Menu
description: "Opens suggestions at the caret when you type a trigger such as @, /, or #."
---

# Trigger Menu

<!-- Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/trigger-menu" // registers the elements
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuGroup,
  TriggerMenuGroupLabel,
  TriggerMenuHint,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuItemIcon,
  TriggerMenuList,
  TriggerMenuSeparator,
  TriggerMenuStatus
} from "ui-effect-sdk/trigger-menu"
```

"Opens suggestions at the caret when you type a trigger such as @, /, or #."

Use the following composition to build a `ui-trigger-menu`:

```text
ui-trigger-menu
├── ui-trigger-menu-input
│   └── textarea
├── ui-trigger-menu-status
└── ui-trigger-menu-content
    ├── ui-trigger-menu-empty
    └── ui-trigger-menu-list
        ├── ui-trigger-menu-item
        └── ui-trigger-menu-item
```

`ui-trigger-menu` holds the triggers and what each one lists, set as its `triggers` property. `ui-trigger-menu-input` wraps the `<textarea>` or `<input>` people type in, and `ui-trigger-menu-content` is the popup with the suggestions. Without a `ui-trigger-menu-content` among its direct children, the menu renders the current trigger's items for you, and so does a list without items of its own. Inside a Token Input, leave out `ui-trigger-menu-input`: the menu suggests into the token input.

## Bindings

| Binding                 | Element                         | Controlled by the Model              |
| ----------------------- | ------------------------------- | ------------------------------------ |
| `TriggerMenu`           | `<ui-trigger-menu>`             | `TriggerMenu.open`: `Schema.Boolean` |
| `TriggerMenuInput`      | `<ui-trigger-menu-input>`       | –                                    |
| `TriggerMenuContent`    | `<ui-trigger-menu-content>`     | –                                    |
| `TriggerMenuList`       | `<ui-trigger-menu-list>`        | –                                    |
| `TriggerMenuItem`       | `<ui-trigger-menu-item>`        | –                                    |
| `TriggerMenuItemIcon`   | `<ui-trigger-menu-item-icon>`   | –                                    |
| `TriggerMenuGroup`      | `<ui-trigger-menu-group>`       | –                                    |
| `TriggerMenuGroupLabel` | `<ui-trigger-menu-group-label>` | –                                    |
| `TriggerMenuSeparator`  | `<ui-trigger-menu-separator>`   | –                                    |
| `TriggerMenuEmpty`      | `<ui-trigger-menu-empty>`       | –                                    |
| `TriggerMenuStatus`     | `<ui-trigger-menu-status>`      | –                                    |
| `TriggerMenuHint`       | `<ui-trigger-menu-hint>`        | –                                    |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-trigger-menu-input > textarea` (`[data-slot="trigger-menu-input"]`): `data-closed` (Present while the list is closed, including while it animates out), `data-open` (Present while the list is open), `data-trigger` (The trigger of the current match, like `@`, while there is one).
- `ui-trigger-menu-content` (`[data-slot="trigger-menu-content"]`): `data-closed` (Present while the list is closed, including while it animates out), `data-starting-style` (Present for the first frame. Style the state you animate from), `data-ending-style` (Present while the list animates out. Style the state you animate to), `data-side` (Where the list ended up, after flipping away from edges), `data-align` (How the list lines up with the trigger), `data-modality` (Whether the keyboard or a pointer is in use, for focus styles), `data-open` (Present while the list is open), `data-trigger` (The trigger of the current match, like `@`, while there is one), `data-has-icons` (Present while any item inside holds an icon part, so items without one can line up).
- `ui-trigger-menu-item` (`[data-slot="trigger-menu-item"]`): `data-disabled` (Present when the item can't be chosen), `data-highlighted` (Present on the highlighted item. Focus stays in the field), `data-has-icon` (Present on an item while it holds an icon part).
- `ui-trigger-menu-item-icon` (`[data-slot="trigger-menu-item-icon"]`): `data-mirror` (Present on an icon that flips in right-to-left text, with `mirror`).
- `ui-trigger-menu-empty` (`[data-slot="trigger-menu-empty"]`): `data-empty` (Present while no item matches), `data-loading` (Present while items load).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                       | Attribute              | Type                                                                                           | Default        | What it does                                                                                                                                              |
| ----------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-trigger-menu>`           | `container`            | `string`                                                                                       |                | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                              |
|                               | `pending-announcement` | `string`                                                                                       | `"Loading"`    | What screen readers hear once an `select` Promise has been pending for a second, so a slow action doesn't pass in silence.                                |
|                               | `status`               | `"error" \| "idle" \| "loading"`                                                               | `"idle"`       | Whether items that come from outside are loading or failed, for the status and empty parts.                                                               |
|                               | `auto-highlight`       | `boolean`                                                                                      | `true`         | Whether the first match is highlighted so Enter and Tab choose it.                                                                                        |
|                               | `loop`                 | `boolean`                                                                                      | `true`         | Whether arrow keys wrap from the last item to the first.                                                                                                  |
|                               | `shortcut`             | `string`                                                                                       | `"ctrl+space"` | Reopens a match dismissed with Escape, with the caret in it.                                                                                              |
|                               | `dismissible`          | `boolean`                                                                                      | `true`         | Whether Escape, an outside press, focus or the window leaving, Android's back gesture and a sheet's swipe can close it.                                   |
|                               | `debug`                | `boolean`                                                                                      |                | Logs every change to the console, with its reason and what caused it.                                                                                     |
| `<ui-trigger-menu-content>`   | `side`                 | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | `"bottom"`     | Which side of the anchor the popup opens on.                                                                                                              |
|                               | `align`                | `"center" \| "start" \| "end"`                                                                 | `"start"`      | How the popup lines up with the anchor along that side.                                                                                                   |
|                               | `side-offset`          | `number`                                                                                       | `4`            | Gap between the anchor and the popup, in pixels.                                                                                                          |
|                               | `align-offset`         | `number`                                                                                       | `0`            | Shift along the anchor, in pixels.                                                                                                                        |
|                               | `collision-padding`    | `number`                                                                                       | `8`            | Space to keep from the viewport edges, in pixels.                                                                                                         |
|                               | `arrow-padding`        | `number`                                                                                       | `6`            | Space to keep between the arrow and the popup's corners, in pixels.                                                                                       |
|                               | `container`            | `string`                                                                                       |                | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                              |
|                               | `anchor`               | `string`                                                                                       |                | Positions the popup against this instead of its trigger: an element, a CSS selector, a point like `{ x, y }`, or anything with `getBoundingClientRect()`. |
|                               | `keep-mounted`         | `boolean`                                                                                      | `false`        | Whether the list stays in the page, hidden, while closed.                                                                                                 |
| `<ui-trigger-menu-item>`      | `value`                | `string`                                                                                       |                | What `select` receives when the item is chosen.                                                                                                           |
|                               | `label`                | `string`                                                                                       |                | The text inserted and matched, when the content isn't plain text.                                                                                         |
|                               | `keywords`             | `string`                                                                                       |                | More words filtering matches.                                                                                                                             |
|                               | `disabled`             | `boolean`                                                                                      |                | Keeps the item from being chosen.                                                                                                                         |
|                               | `index`                | `number`                                                                                       |                | The item's position among all items, for virtualized lists that render only some.                                                                         |
| `<ui-trigger-menu-item-icon>` | `mirror`               | `boolean`                                                                                      | `false`        | Flips the icon horizontally in right-to-left text, for icons that point a way, like arrows and chevrons.                                                  |

## Example

In the ui-effect-sdk repository: `example/src/token-input.ts`.
