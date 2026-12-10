---
title: Drawer
description: "A sheet you can open, drag, and resize from an edge of the screen."
---

# Drawer

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/drawer" // registers the elements
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerOutlet,
  DrawerShortcut,
  DrawerTitle,
  DrawerTrigger,
  DrawerViewport
} from "ui-effect-sdk/drawer"
```

A sheet you can open, drag, and resize from an edge of the screen.

Use the following composition to build a `ui-drawer`:

```text
ui-drawer
├── ui-drawer-trigger
│   └── button
├── ui-drawer-backdrop
└── ui-drawer-content
    ├── ui-drawer-title
    ├── ui-drawer-description
    └── ui-drawer-close
        └── button
```

The content is the sheet. The drawer positions it inside a full-screen viewport and moves it with `translate`. Give it a size, a surface, and corners; leave positioning and translation to the drawer. Give the backdrop a color, such as `bg-black/30`; the drawer manages its opacity. Give the content and backdrop `hidden` to keep them hidden before the elements upgrade.

## Bindings

| Binding             | Element                   | Controlled by the Model                                          |
| ------------------- | ------------------------- | ---------------------------------------------------------------- |
| `Drawer`            | `<ui-drawer>`             | `Drawer.open`: `Schema.Boolean`<br>`Drawer.snapPoint(schema, …)` |
| `DrawerTrigger`     | `<ui-drawer-trigger>`     | –                                                                |
| `DrawerClose`       | `<ui-drawer-close>`       | –                                                                |
| `DrawerShortcut`    | `<ui-drawer-shortcut>`    | –                                                                |
| `DrawerBackdrop`    | `<ui-drawer-backdrop>`    | –                                                                |
| `DrawerViewport`    | `<ui-drawer-viewport>`    | –                                                                |
| `DrawerContent`     | `<ui-drawer-content>`     | –                                                                |
| `DrawerHandle`      | `<ui-drawer-handle>`      | –                                                                |
| `DrawerOutlet`      | `<ui-drawer-outlet>`      | –                                                                |
| `DrawerTitle`       | `<ui-drawer-title>`       | –                                                                |
| `DrawerDescription` | `<ui-drawer-description>` | –                                                                |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-drawer-trigger > button` (`[data-slot="drawer-trigger"]`): `data-closed` (Present while the drawer is closed, including while it animates out), `data-disabled` (Present when the trigger is disabled), `data-open` (Present while the drawer is open. On a trigger, while it's open from that trigger).
- `ui-drawer-close > a` or `ui-drawer-close > button` (`[data-slot="drawer-close"]`): `data-disabled`, `data-pending` (Present on a Close part while its action runs).
- `ui-drawer-backdrop` (`[data-slot="drawer-backdrop"]`): `data-closed` (Present while the drawer is closed, including while it animates out), `data-open` (Present while the drawer is open. On a trigger, while it's open from that trigger), `data-interactive` (Present while it rests at or below `modalAbove`, so the page behind is usable. The backdrop lets presses through), `data-starting-style` (Present for the first frame. The drawer slides itself, so leave the content's translate and the backdrop's opacity alone), `data-ending-style` (Present while the drawer animates out), `data-dragging` (Present while a finger, mouse or pen drags it).
- `ui-drawer-viewport` (`[data-slot="drawer-viewport"]`): `data-side` (The edge it comes from, with `start` and `end` resolved for the writing direction), `data-closed` (Present while the drawer is closed, including while it animates out), `data-open` (Present while the drawer is open. On a trigger, while it's open from that trigger), `data-keyboard` (Present on the viewport while the on-screen keyboard covers part of the page).
- `ui-drawer-content` (`[data-slot="drawer-content"]`): `data-closed` (Present while the drawer is closed, including while it animates out), `data-side` (The edge it comes from, with `start` and `end` resolved for the writing direction), `data-open` (Present while the drawer is open. On a trigger, while it's open from that trigger), `data-snap-point` (The snap point it rests on or is moving to, as written, like `0.5` or `content`), `data-interactive` (Present while it rests at or below `modalAbove`, so the page behind is usable. The backdrop lets presses through), `data-starting-style` (Present for the first frame. The drawer slides itself, so leave the content's translate and the backdrop's opacity alone), `data-ending-style` (Present while the drawer animates out), `data-driver` (What moves it), `data-expanded` (Present while it rests at its largest snap point), `data-dragging` (Present while a finger, mouse or pen drags it).
- `ui-drawer-handle` (`[data-slot="drawer-handle"]`): `data-snap-point` (The snap point it rests on or is moving to, as written, like `0.5` or `content`), `data-expanded` (Present while it rests at its largest snap point).
- `ui-drawer-outlet` (`[data-slot="drawer-outlet"]`): `data-closed` (Present while the drawer is closed, including while it animates out), `data-open` (Present while the drawer is open. On a trigger, while it's open from that trigger).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                | Attribute                 | Type                                                                                           | Default                                       | What it does                                                                                                                                                             |
| ---------------------- | ------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `<ui-drawer>`          | `container`               | `string`                                                                                       |                                               | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                                             |
|                        | `dismissible`             | `boolean`                                                                                      | `true`                                        | Whether Escape, an outside press and Android's back gesture can close the dialog.                                                                                        |
|                        | `persistent-elements`     | `string`                                                                                       |                                               | Elements that stay usable while the dialog makes the page inert, like a chat launcher or a password manager's button.                                                    |
|                        | `pending-announcement`    | `string`                                                                                       | `"Loading"`                                   | What screen readers hear once a Close part's action has been running for a second, so a slow action doesn't pass in silence.                                             |
|                        | `modal`                   | `boolean \| "trap-focus"`                                                                      | `true`                                        | `true`: the rest of the page is inert and doesn't scroll, focus is trapped, and an outside press only closes the drawer.                                                 |
|                        | `close-on-outside-press`  | `boolean`                                                                                      | `true, or false while the drawer isn't modal` | Whether pressing outside the drawer, like on its backdrop, closes it.                                                                                                    |
|                        | `snap-points`             | `string`                                                                                       | `["content"]`                                 | Where the drawer can rest, from the edge it comes from: a fraction of the screen up to 1, pixels above 1, `"…px"`, `"…rem"`, `"…%"`, or `"content"` for its own size.    |
|                        | `side`                    | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | `"bottom"`                                    | The edge it comes from.                                                                                                                                                  |
|                        | `modal-above`             | `number \| "content" \| `${number}px` \| `${number}rem`\|`${number}%``                         |                                               | At or below this snap point the page stays usable and undimmed, like Maps: no inert page, no scroll lock, no `aria-modal`, and presses beside the drawer reach the page. |
|                        | `driver`                  | `"pointer" \| "auto" \| "scroll-snap"`                                                         | `"auto"`                                      | How it moves.                                                                                                                                                            |
|                        | `expand-on-scroll`        | `boolean`                                                                                      | `true`                                        | Whether dragging toward a larger snap point on scrollable content moves the drawer first, until it's at its largest.                                                     |
|                        | `theme-color`             | `boolean`                                                                                      | `false`                                       | Whether `<meta name="theme-color">` dims with the backdrop, so Safari's toolbars darken too.                                                                             |
|                        | `prevent-edge-swipe`      | `boolean`                                                                                      | `false`                                       | Whether presses on the drawer near the screen's left and right edges are kept from starting iOS Safari's back and forward swipe.                                         |
|                        | `debug`                   | `boolean`                                                                                      |                                               | Logs every change to the console, with its reason and what caused it.                                                                                                    |
| `<ui-drawer-trigger>`  | `disabled`                | `boolean`                                                                                      | `false`                                       | Stops the trigger from opening the dialog.                                                                                                                               |
|                        | `focusable-when-disabled` | `boolean`                                                                                      | `false`                                       | Keeps a disabled trigger in the tab order with `aria-disabled` instead of the native attribute, so it can host a tooltip that says why.                                  |
|                        | `shortcut`                | `string`                                                                                       |                                               | A keyboard shortcut that presses the trigger, like `"mod+k"`.                                                                                                            |
| `<ui-drawer-close>`    | `value`                   | `string`                                                                                       |                                               | Reported as `returnValue` in `openchange` and by the controller's `open()`.                                                                                              |
| `<ui-drawer-shortcut>` | `shortcut`                | `string`                                                                                       |                                               | The keys to show, like `"mod+s"`.                                                                                                                                        |
| `<ui-drawer-content>`  | `container`               | `string`                                                                                       |                                               | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                                                             |
|                        | `initial-focus`           | `"none" \| string \| "auto" \| "content"`                                                      | `"auto"`                                      | Where focus goes when the dialog opens.                                                                                                                                  |
|                        | `final-focus`             | `"none" \| string \| "trigger"`                                                                | `"trigger"`                                   | Where focus goes when the dialog closes while focus is inside it.                                                                                                        |
|                        | `keep-mounted`            | `boolean`                                                                                      | `false`                                       | Whether the dialog stays in the page, hidden, while closed.                                                                                                              |

## Example

In the ui-effect-sdk repository: `example/src/Combos.ts`, `example/src/Schedule.ts`, `example/src/Shop.ts`.
