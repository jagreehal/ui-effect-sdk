---
title: Popover
description: "Edit or explore something beside its trigger."
---

# Popover

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/popover" // registers the elements
import {
  Popover,
  PopoverArrow,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverShortcut,
  PopoverTitle,
  PopoverTrigger
} from "ui-effect-sdk/popover"
```

Edit or explore something beside its trigger.

Use the following composition to build a `ui-popover`:

```text
ui-popover
├── ui-popover-trigger
│   └── button
└── ui-popover-content
    ├── ui-popover-arrow
    ├── ui-popover-title
    ├── ui-popover-description
    └── ui-popover-close
        └── button
```

The content has the dialog role. Its title names it and its description adds context. The arrow is optional, and a popover can have several Close parts. The trigger can live inside the popover or [connect from elsewhere](#triggers-outside-the-popover).

## Bindings

| Binding              | Element                    | Controlled by the Model          |
| -------------------- | -------------------------- | -------------------------------- |
| `Popover`            | `<ui-popover>`             | `Popover.open`: `Schema.Boolean` |
| `PopoverTrigger`     | `<ui-popover-trigger>`     | –                                |
| `PopoverClose`       | `<ui-popover-close>`       | –                                |
| `PopoverShortcut`    | `<ui-popover-shortcut>`    | –                                |
| `PopoverContent`     | `<ui-popover-content>`     | –                                |
| `PopoverTitle`       | `<ui-popover-title>`       | –                                |
| `PopoverDescription` | `<ui-popover-description>` | –                                |
| `PopoverArrow`       | `<ui-popover-arrow>`       | –                                |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-popover-trigger > button` (`[data-slot="popover-trigger"]`): `data-closed` (Present while the popover is closed, including while it animates out), `data-disabled` (Present when the trigger is disabled), `data-open` (Present while the popover is open. On a trigger, while it's open from that trigger).
- `ui-popover-content` (`[data-slot="popover-content"]`): `data-closed` (Present while the popover is closed, including while it animates out), `data-presentation` (How the popover presents this time it's open), `data-open` (Present while the popover is open. On a trigger, while it's open from that trigger), `data-starting-style` (Present for the first frame. Style the state you animate from), `data-ending-style` (Present while the popover animates out. Style the state you animate to), `data-side` (Where the popover ended up, after flipping away from edges. Set on the arrow too), `data-align` (How the popover lines up with its trigger).
- `ui-popover-arrow` (`[data-slot="popover-arrow"]`): `data-closed` (Present while the popover is closed, including while it animates out), `data-open` (Present while the popover is open. On a trigger, while it's open from that trigger), `data-side` (Where the popover ended up, after flipping away from edges. Set on the arrow too), `data-align` (How the popover lines up with its trigger), `data-arrow-clamped` (Present on the arrow when it stops short of the middle of the trigger, held back by `arrowPadding`).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                 | Attribute                 | Type                                                                                           | Default                                       | What it does                                                                                                                                                                              |
| ----------------------- | ------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-popover>`          | `container`               | `string`                                                                                       |                                               | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                                                              |
|                         | `modal`                   | `boolean \| "trap-focus"`                                                                      | `false, or true while it presents as a sheet` | `false`: the rest of the page stays usable, and focus leaving the popover closes it.                                                                                                      |
|                         | `open-on-hover`           | `boolean`                                                                                      | `false`                                       | Whether resting the pointer on the trigger opens the popover.                                                                                                                             |
|                         | `delay`                   | `number`                                                                                       | `300`                                         | Milliseconds the pointer rests on the trigger before the popover opens, with `openOnHover`.                                                                                               |
|                         | `close-delay`             | `number`                                                                                       | `0`                                           | Milliseconds before the popover closes once the pointer leaves it and its trigger, with `openOnHover`.                                                                                    |
|                         | `presentation`            | `"popover" \| "sheet" \| "auto"`                                                               | `"popover"`                                   | How the popover presents.                                                                                                                                                                 |
|                         | `dismissible`             | `boolean`                                                                                      | `true`                                        | Whether Escape, an outside press, focus or the window leaving, Android's back gesture and a sheet's swipe can close it.                                                                   |
|                         | `debug`                   | `boolean`                                                                                      |                                               | Logs every change to the console, with its reason and what caused it.                                                                                                                     |
| `<ui-popover-trigger>`  | `disabled`                | `boolean`                                                                                      | `false`                                       | Stops the trigger from opening the popover.                                                                                                                                               |
|                         | `focusable-when-disabled` | `boolean`                                                                                      | `false`                                       | Keeps a disabled trigger in the tab order with `aria-disabled` instead of the native attribute, so it can host a tooltip that says why.                                                   |
|                         | `shortcut`                | `string`                                                                                       |                                               | A keyboard shortcut that presses the trigger, like `"mod+i"`.                                                                                                                             |
| `<ui-popover-shortcut>` | `shortcut`                | `string`                                                                                       |                                               | The keys to show, like `"mod+s"`.                                                                                                                                                         |
| `<ui-popover-content>`  | `side`                    | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | `"bottom"`                                    | Which side of the anchor the popup opens on.                                                                                                                                              |
|                         | `align`                   | `"center" \| "start" \| "end"`                                                                 | `"center"`                                    | How the popup lines up with the anchor along that side.                                                                                                                                   |
|                         | `side-offset`             | `number`                                                                                       | `4`                                           | Gap between the anchor and the popup, in pixels.                                                                                                                                          |
|                         | `align-offset`            | `number`                                                                                       | `0`                                           | Shift along the anchor, in pixels.                                                                                                                                                        |
|                         | `collision-padding`       | `number`                                                                                       | `8`                                           | Space to keep from the viewport edges, in pixels.                                                                                                                                         |
|                         | `container`               | `string`                                                                                       |                                               | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                                                              |
|                         | `arrow-padding`           | `number`                                                                                       | `6`                                           | Space to keep between the arrow and the popup's corners, in pixels.                                                                                                                       |
|                         | `anchor`                  | `string`                                                                                       |                                               | Positions the popup against this instead of its trigger: an element, a CSS selector, a point like `{ x, y }`, or anything with `getBoundingClientRect()`.                                 |
|                         | `initial-focus`           | `"none" \| string \| "auto" \| "content"`                                                      | `"auto"`                                      | Where focus goes when the popover opens.                                                                                                                                                  |
|                         | `final-focus`             | `"none" \| string \| "trigger"`                                                                | `"trigger"`                                   | Where focus goes when the popover closes while focus is inside it.                                                                                                                        |
|                         | `keep-mounted`            | `boolean`                                                                                      | `false`                                       | Whether the popover stays in the page, hidden, while closed.                                                                                                                              |
|                         | `inline`                  | `boolean`                                                                                      | `false`                                       | Renders the popover where it is in the page instead of above it, inside its parent's layout and stacking, and leaves placing it to your CSS: `side`, `align` and the offsets don't apply. |

## Example

In the ui-effect-sdk repository: `example/src/Combos.ts`, `example/src/Preferences.ts`.
