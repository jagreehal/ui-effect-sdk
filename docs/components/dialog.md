---
title: Dialog
description: "Open a focused task over the page."
---

# Dialog

<!-- Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/dialog" // registers the elements
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
  DialogViewport
} from "ui-effect-sdk/dialog"
```

Open a focused task over the page.

Use the following composition to build a `ui-dialog`:

```text
ui-dialog
├── ui-dialog-trigger
│   └── button
├── ui-dialog-backdrop
└── ui-dialog-content
    ├── ui-dialog-title
    ├── ui-dialog-description
    └── ui-dialog-close
        └── button
```

The title names the dialog; the description gives it context. A dialog can have several Close parts, each wrapping its own native button. Give an icon-only close button an accessible name, as the first example does. Give the content and backdrop `hidden` to keep them hidden before the elements upgrade.

The backdrop is optional. Without one, style the content’s `::backdrop`. For a question that requires an explicit answer, use Alert Dialog.

## Bindings

| Binding             | Element                   | Controlled by the Model         |
| ------------------- | ------------------------- | ------------------------------- |
| `Dialog`            | `<ui-dialog>`             | `Dialog.open`: `Schema.Boolean` |
| `DialogViewport`    | `<ui-dialog-viewport>`    | –                               |
| `DialogTrigger`     | `<ui-dialog-trigger>`     | –                               |
| `DialogClose`       | `<ui-dialog-close>`       | –                               |
| `DialogShortcut`    | `<ui-dialog-shortcut>`    | –                               |
| `DialogBackdrop`    | `<ui-dialog-backdrop>`    | –                               |
| `DialogContent`     | `<ui-dialog-content>`     | –                               |
| `DialogTitle`       | `<ui-dialog-title>`       | –                               |
| `DialogDescription` | `<ui-dialog-description>` | –                               |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-dialog-viewport` (`[data-slot="dialog-viewport"]`): `data-closed` (Present while the dialog is closed, including while it animates out), `data-presentation` (How the dialog presents this time it's open), `data-open` (Present while the dialog is open. On a trigger, while it's open from that trigger).
- `ui-dialog-trigger > button` (`[data-slot="dialog-trigger"]`): `data-closed` (Present while the dialog is closed, including while it animates out), `data-disabled` (Present when the trigger is disabled), `data-open` (Present while the dialog is open. On a trigger, while it's open from that trigger).
- `ui-dialog-close > button` (`[data-slot="dialog-close"]`): `data-disabled`, `data-pending` (Present on a Close part while its action runs).
- `ui-dialog-backdrop` (`[data-slot="dialog-backdrop"]`): `data-closed` (Present while the dialog is closed, including while it animates out), `data-open` (Present while the dialog is open. On a trigger, while it's open from that trigger), `data-starting-style` (Present for the first frame. Style the state you animate from), `data-ending-style` (Present while the dialog animates out. Style the state you animate to).
- `ui-dialog-content` (`[data-slot="dialog-content"]`): `data-closed` (Present while the dialog is closed, including while it animates out), `data-viewport` (Present on the content while it sits in a viewport), `data-presentation` (How the dialog presents this time it's open), `data-open` (Present while the dialog is open. On a trigger, while it's open from that trigger), `data-starting-style` (Present for the first frame. Style the state you animate from), `data-ending-style` (Present while the dialog animates out. Style the state you animate to).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                | Attribute                 | Type                                      | Default                                | What it does                                                                                                                            |
| ---------------------- | ------------------------- | ----------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-dialog>`          | `container`               | `string`                                  |                                        | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                            |
|                        | `dismissible`             | `boolean`                                 | `true`                                 | Whether Escape, an outside press and Android's back gesture can close the dialog.                                                       |
|                        | `persistent-elements`     | `string`                                  |                                        | Elements that stay usable while the dialog makes the page inert, like a chat launcher or a password manager's button.                   |
|                        | `pending-announcement`    | `string`                                  | `"Loading"`                            | What screen readers hear once a Close part's action has been running for a second, so a slow action doesn't pass in silence.            |
|                        | `modal`                   | `boolean \| "trap-focus"`                 | `true`                                 | `true`: the rest of the page is inert and doesn't scroll, focus is trapped, and an outside press only closes the dialog.                |
|                        | `close-on-outside-press`  | `boolean`                                 | `true, or false when `modal` is false` | Whether pressing outside the dialog, like on its backdrop, closes it.                                                                   |
|                        | `presentation`            | `"dialog" \| "sheet" \| "auto"`           | `"dialog"`                             | How the dialog presents.                                                                                                                |
|                        | `debug`                   | `boolean`                                 |                                        | Logs every change to the console, with its reason and what caused it.                                                                   |
| `<ui-dialog-viewport>` | `keep-mounted`            | `boolean`                                 | `false`                                | Whether it stays in the page, hidden, while the dialog is closed, with the content and the backdrop.                                    |
| `<ui-dialog-trigger>`  | `disabled`                | `boolean`                                 | `false`                                | Stops the trigger from opening the dialog.                                                                                              |
|                        | `focusable-when-disabled` | `boolean`                                 | `false`                                | Keeps a disabled trigger in the tab order with `aria-disabled` instead of the native attribute, so it can host a tooltip that says why. |
|                        | `shortcut`                | `string`                                  |                                        | A keyboard shortcut that presses the trigger, like `"mod+k"`.                                                                           |
| `<ui-dialog-close>`    | `value`                   | `string`                                  |                                        | Reported as `returnValue` in `openchange` and by the controller's `open()`.                                                             |
| `<ui-dialog-shortcut>` | `shortcut`                | `string`                                  |                                        | The keys to show, like `"mod+s"`.                                                                                                       |
| `<ui-dialog-content>`  | `container`               | `string`                                  |                                        | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                            |
|                        | `initial-focus`           | `"none" \| string \| "auto" \| "content"` | `"auto"`                               | Where focus goes when the dialog opens.                                                                                                 |
|                        | `final-focus`             | `"none" \| string \| "trigger"`           | `"trigger"`                            | Where focus goes when the dialog closes while focus is inside it.                                                                       |
|                        | `keep-mounted`            | `boolean`                                 | `false`                                | Whether the dialog stays in the page, hidden, while closed.                                                                             |
|                        | `inline`                  | `boolean`                                 | `false`                                | Renders the dialog and its backdrop where they are in the page instead of above it, so it can stay inside a frame, like an app preview. |

## Example

In the ui-effect-sdk repository: `example/src/Combos.ts`, `example/src/Payment.ts`.
