---
title: Menu
description: "Choose actions and settings from a button or a context menu."
---

# Menu

<!-- Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/menu" // registers the elements
import {
  Menu,
  MenuArrow,
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger
} from "ui-effect-sdk/menu"
```

Choose actions and settings from a button or a context menu.

Use the following composition to build a `ui-menu`:

```text
ui-menu
├── ui-menu-trigger
│   └── button
└── ui-menu-content
    ├── ui-menu-item
    └── ui-menu-item
```

Give items a `value` and handle the menu’s `action` event to run the selected command. A Group and GroupLabel can organize related actions; a Separator divides them without becoming a focus stop.

Pass a promise to `event.detail.waitUntil()` in the menu’s `action` listener or an item’s `select` listener to keep the item pending. It gets `data-pending`, `aria-busy` and `aria-disabled`, the menu stays open, and choosing it again does nothing until the promise settles. The menu closes once it resolves. A rejection keeps it open and puts the reason in the item’s `error` state until the next try. After a second, screen readers hear the `pending-announcement` attribute, “Loading” by default.

A submenu inside the menu: its &lt;ui-menu-sub-trigger&gt; is an item that opens its &lt;ui-menu-sub-content&gt; beside it.

## Bindings

| Binding              | Element                     | Controlled by the Model                      |
| -------------------- | --------------------------- | -------------------------------------------- |
| `Menu`               | `<ui-menu>`                 | `Menu.open`: `Schema.Boolean`                |
| `MenuSub`            | `<ui-menu-sub>`             | `MenuSub.open`: `Schema.Boolean`             |
| `MenuTrigger`        | `<ui-menu-trigger>`         | –                                            |
| `MenuContextTrigger` | `<ui-menu-context-trigger>` | –                                            |
| `MenuContent`        | `<ui-menu-content>`         | –                                            |
| `MenuSubContent`     | `<ui-menu-sub-content>`     | –                                            |
| `MenuSubTrigger`     | `<ui-menu-sub-trigger>`     | –                                            |
| `MenuItem`           | `<ui-menu-item>`            | –                                            |
| `MenuCheckboxItem`   | `<ui-menu-checkbox-item>`   | `MenuCheckboxItem.checked`: `Schema.Boolean` |
| `MenuRadioGroup`     | `<ui-menu-radio-group>`     | `MenuRadioGroup.value`: `Schema.String`      |
| `MenuRadioItem`      | `<ui-menu-radio-item>`      | –                                            |
| `MenuItemIndicator`  | `<ui-menu-item-indicator>`  | –                                            |
| `MenuGroup`          | `<ui-menu-group>`           | –                                            |
| `MenuGroupLabel`     | `<ui-menu-group-label>`     | –                                            |
| `MenuSeparator`      | `<ui-menu-separator>`       | –                                            |
| `MenuShortcut`       | `<ui-menu-shortcut>`        | –                                            |
| `MenuItemIcon`       | `<ui-menu-item-icon>`       | –                                            |
| `MenuArrow`          | `<ui-menu-arrow>`           | –                                            |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-menu-trigger > button` (`[data-slot="menu-trigger"]`): `data-closed` (Present on a trigger while the menu isn't open from it), `data-open` (Present on the trigger that opened the menu, while it's open).
- `ui-menu-context-trigger` (`[data-slot="menu-context-trigger"]`): `data-closed` (Present on an area while the menu isn't open from it), `data-disabled` (Present when the area is disabled), `data-open` (Present on the area that opened the menu, while it's open).
- `ui-menu-content` (`[data-slot="menu-content"]`): `data-closed` (Present while the menu is closed, including while it animates out), `data-presentation` (How the menu presents this time it's open. Submenus present like their root), `data-nested` (Present on submenus), `data-open` (Present while the menu is open. A submenu trigger has it while its submenu is open), `data-starting-style` (Present for the first frame. Style the state you animate from), `data-ending-style` (Present while the menu animates out. Style the state you animate to), `data-side` (Where the menu ended up, after flipping away from edges), `data-align` (How the menu lines up with its trigger), `data-modality` (Whether the keyboard or a pointer is in use, for focus styles), `data-has-icons` (Present while any item inside holds an icon part, so items without one can line up).
- `ui-menu-item` (`[data-slot="menu-item"]`): `data-disabled` (Present when the item can't be chosen), `data-highlighted` (Present on the item with keyboard focus or under the pointer), `data-has-icon` (Present on an item while it holds an icon part).
- `ui-menu-checkbox-item` (`[data-slot="menu-checkbox-item"]`): `data-checked` (Present on checked checkbox items, and on the radio item that's its group's value), `data-unchecked` (Present on items that aren't checked), `data-highlighted` (Present on the item with keyboard focus or under the pointer).
- `ui-menu-radio-item` (`[data-slot="menu-radio-item"]`): `data-checked` (Present on checked checkbox items, and on the radio item that's its group's value), `data-unchecked` (Present on items that aren't checked), `data-highlighted` (Present on the item with keyboard focus or under the pointer).
- `ui-menu-item-indicator` (`[data-slot="menu-item-indicator"]`): `data-checked` (Present while its item is checked), `data-unchecked` (Present while its item isn't checked, with `keepMounted`).
- `ui-menu-item-icon` (`[data-slot="menu-item-icon"]`): `data-mirror` (Present on an icon that flips in right-to-left text, with `mirror`).
- `ui-menu-arrow` (`[data-slot="menu-arrow"]`): `data-closed` (Present while the menu is closed, including while it animates out), `data-open` (Present while the menu is open), `data-side` (Where the menu ended up, after flipping away from edges), `data-align` (How the menu lines up with its trigger), `data-arrow-clamped` (Present on the arrow when it stops short of the middle of the trigger, held back by `arrowPadding`).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                     | Attribute                 | Type                                                                                           | Default                                           | What it does                                                                                                                                              |
| --------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-menu>`                 | `container`               | `string`                                                                                       |                                                   | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                              |
|                             | `pending-announcement`    | `string`                                                                                       | `"Loading"`                                       | What screen readers hear once an item has been pending for a second, so a slow action doesn't pass in silence.                                            |
|                             | `item-shortcuts`          | `boolean`                                                                                      | `true`                                            | Whether a data menu runs its items' shortcuts while closed.                                                                                               |
|                             | `loop`                    | `boolean`                                                                                      | `true`                                            | Whether arrow keys wrap from the last item to the first.                                                                                                  |
|                             | `delay`                   | `number`                                                                                       | `100`                                             | Milliseconds the pointer rests on a submenu trigger before its submenu opens.                                                                             |
|                             | `presentation`            | `"popover" \| "sheet" \| "auto"`                                                               | `"popover"`                                       | How the menu presents.                                                                                                                                    |
|                             | `modal`                   | `boolean \| "pointer"`                                                                         | `"pointer", or true while it presents as a sheet` | `"pointer"`: an outside press only closes the menu.                                                                                                       |
|                             | `dismissible`             | `boolean`                                                                                      | `true`                                            | Whether Escape, an outside press, focus or the window leaving, Android's back gesture and a sheet's swipe can close it.                                   |
|                             | `debug`                   | `boolean`                                                                                      |                                                   | Logs every change to the console, with its reason and what caused it.                                                                                     |
| `<ui-menu-sub>`             | `pending-announcement`    | `string`                                                                                       | `"Loading"`                                       | What screen readers hear once an item has been pending for a second, so a slow action doesn't pass in silence.                                            |
|                             | `loop`                    | `boolean`                                                                                      | `true`                                            | Whether arrow keys wrap from the last item to the first.                                                                                                  |
|                             | `delay`                   | `number`                                                                                       | `100`                                             | Milliseconds the pointer rests on a submenu trigger before its submenu opens.                                                                             |
|                             | `debug`                   | `boolean`                                                                                      |                                                   | Logs every change to the console, with its reason and what caused it.                                                                                     |
| `<ui-menu-trigger>`         | `disabled`                | `boolean`                                                                                      | `false`                                           | Stops the trigger from opening the menu.                                                                                                                  |
|                             | `focusable-when-disabled` | `boolean`                                                                                      | `false`                                           | Keeps a disabled trigger in the tab order with `aria-disabled` instead of the native attribute, so it can host a tooltip that says why.                   |
|                             | `shortcut`                | `string`                                                                                       |                                                   | A keyboard shortcut that opens the menu from anywhere, like `"mod+j"`.                                                                                    |
| `<ui-menu-context-trigger>` | `disabled`                | `boolean`                                                                                      | `false`                                           | Stops a right-click, a long press or Shift+F10 from opening the menu here.                                                                                |
| `<ui-menu-content>`         | `side`                    | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | `"bottom"`                                        | Which side of the anchor the popup opens on.                                                                                                              |
|                             | `align`                   | `"center" \| "start" \| "end"`                                                                 | `"start"`                                         | How the popup lines up with the anchor along that side.                                                                                                   |
|                             | `side-offset`             | `number`                                                                                       | `4`                                               | Gap between the anchor and the popup, in pixels.                                                                                                          |
|                             | `align-offset`            | `number`                                                                                       |                                                   | Shift along the anchor, in pixels.                                                                                                                        |
|                             | `collision-padding`       | `number`                                                                                       | `8`                                               | Space to keep from the viewport edges, in pixels.                                                                                                         |
|                             | `arrow-padding`           | `number`                                                                                       | `6`                                               | Space to keep between the arrow and the popup's corners, in pixels.                                                                                       |
|                             | `container`               | `string`                                                                                       |                                                   | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                              |
|                             | `anchor`                  | `string`                                                                                       |                                                   | Positions the popup against this instead of its trigger: an element, a CSS selector, a point like `{ x, y }`, or anything with `getBoundingClientRect()`. |
|                             | `final-focus`             | `"none" \| string \| "trigger"`                                                                | `"trigger"`                                       | Where focus goes when the menu closes while focus is inside it.                                                                                           |
|                             | `keep-mounted`            | `boolean`                                                                                      | `false`                                           | Whether the menu stays in the page, hidden, while closed.                                                                                                 |
| `<ui-menu-sub-content>`     | `side`                    | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | `"bottom"`                                        | Which side of the anchor the popup opens on.                                                                                                              |
|                             | `align`                   | `"center" \| "start" \| "end"`                                                                 | `"start"`                                         | How the popup lines up with the anchor along that side.                                                                                                   |
|                             | `side-offset`             | `number`                                                                                       | `4`                                               | Gap between the anchor and the popup, in pixels.                                                                                                          |
|                             | `align-offset`            | `number`                                                                                       |                                                   | Shift along the anchor, in pixels.                                                                                                                        |
|                             | `collision-padding`       | `number`                                                                                       | `8`                                               | Space to keep from the viewport edges, in pixels.                                                                                                         |
|                             | `arrow-padding`           | `number`                                                                                       | `6`                                               | Space to keep between the arrow and the popup's corners, in pixels.                                                                                       |
|                             | `anchor`                  | `string`                                                                                       |                                                   | Positions the popup against this instead of its trigger: an element, a CSS selector, a point like `{ x, y }`, or anything with `getBoundingClientRect()`. |
|                             | `final-focus`             | `"none" \| string \| "trigger"`                                                                | `"trigger"`                                       | Where focus goes when the menu closes while focus is inside it.                                                                                           |
|                             | `keep-mounted`            | `boolean`                                                                                      | `false`                                           | Whether the menu stays in the page, hidden, while closed.                                                                                                 |
| `<ui-menu-sub-trigger>`     | `disabled`                | `boolean`                                                                                      | `false`                                           | Stops the trigger from opening the menu.                                                                                                                  |
|                             | `focusable-when-disabled` | `boolean`                                                                                      | `false`                                           | Keeps a disabled trigger in the tab order with `aria-disabled` instead of the native attribute, so it can host a tooltip that says why.                   |
|                             | `shortcut`                | `string`                                                                                       |                                                   | A keyboard shortcut that opens the menu from anywhere, like `"mod+j"`.                                                                                    |
| `<ui-menu-item>`            | `value`                   | `string`                                                                                       |                                                   | Passed to `action` when the item runs.                                                                                                                    |
|                             | `label`                   | `string`                                                                                       |                                                   | The text typeahead matches, when the content isn't plain text.                                                                                            |
|                             | `disabled`                | `boolean`                                                                                      |                                                   | Keeps the item focusable but stops it from running, as the menu pattern asks.                                                                             |
|                             | `destructive`             | `boolean`                                                                                      |                                                   | Styles the item as dangerous, like Delete.                                                                                                                |
|                             | `shortcut`                | `string`                                                                                       |                                                   | A keyboard shortcut like `"mod+n"`.                                                                                                                       |
|                             | `close-on-select`         | `boolean`                                                                                      | `true`                                            | Whether running the item closes the menu.                                                                                                                 |
| `<ui-menu-checkbox-item>`   | `value`                   | `string`                                                                                       |                                                   | Identifies the item, in the menu's `checkedchange`.                                                                                                       |
|                             | `label`                   | `string`                                                                                       |                                                   | The text typeahead matches, when the content isn't plain text.                                                                                            |
|                             | `disabled`                | `boolean`                                                                                      |                                                   | Keeps the item focusable but stops it from toggling, as the menu pattern asks.                                                                            |
|                             | `close-on-select`         | `boolean`                                                                                      | `false`                                           | Whether toggling closes the menu.                                                                                                                         |
| `<ui-menu-radio-item>`      | `value`                   | `string`                                                                                       |                                                   | Selected in the group when the item is chosen.                                                                                                            |
|                             | `label`                   | `string`                                                                                       |                                                   | The text typeahead matches, when the content isn't plain text.                                                                                            |
|                             | `disabled`                | `boolean`                                                                                      |                                                   | Keeps the item focusable but stops it from being chosen, as the menu pattern asks.                                                                        |
|                             | `close-on-select`         | `boolean`                                                                                      | `false`                                           | Whether choosing the item closes the menu.                                                                                                                |
| `<ui-menu-item-indicator>`  | `keep-mounted`            | `boolean`                                                                                      | `false`                                           | Whether the indicator stays in the page while its item is unchecked, so it can be styled or animated in both states.                                      |
| `<ui-menu-item-icon>`       | `mirror`                  | `boolean`                                                                                      | `false`                                           | Flips the icon horizontally in right-to-left text, for icons that point a way, like arrows and chevrons.                                                  |

## Example

In the ui-effect-sdk repository: `example/src/Combos.ts`, `example/src/Workspace.ts`.
