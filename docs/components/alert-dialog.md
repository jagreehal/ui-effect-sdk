---
title: Alert Dialog
description: "Ask someone to confirm an action before you continue."
---

# Alert Dialog

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/alert-dialog" // registers the elements
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogShortcut,
  AlertDialogTitle,
  AlertDialogTrigger
} from "ui-effect-sdk/alert-dialog"
```

Ask someone to confirm an action before you continue.

Use the following composition to build a `ui-alert-dialog`:

```text
ui-alert-dialog
├── ui-alert-dialog-trigger
│   └── button
├── ui-alert-dialog-backdrop
└── ui-alert-dialog-content
    ├── ui-alert-dialog-title
    ├── ui-alert-dialog-description
    ├── ui-alert-dialog-close
    │   └── button
    └── ui-alert-dialog-close
        └── button
```

Put the question in `ui-alert-dialog-title`, explain what happens in `ui-alert-dialog-description`, and wrap each answer's native button in `ui-alert-dialog-close`. Add `ui-alert-dialog-backdrop` to dim the page. Give the content and backdrop `hidden` to keep them hidden before the elements upgrade.

A Close part reports its `value` when it closes. `value="confirm"` is the agreeing answer that the [confirm helper](#confirm) recognizes.

## Bindings

| Binding                  | Element                         | Controlled by the Model              |
| ------------------------ | ------------------------------- | ------------------------------------ |
| `AlertDialog`            | `<ui-alert-dialog>`             | `AlertDialog.open`: `Schema.Boolean` |
| `AlertDialogTrigger`     | `<ui-alert-dialog-trigger>`     | –                                    |
| `AlertDialogClose`       | `<ui-alert-dialog-close>`       | –                                    |
| `AlertDialogShortcut`    | `<ui-alert-dialog-shortcut>`    | –                                    |
| `AlertDialogBackdrop`    | `<ui-alert-dialog-backdrop>`    | –                                    |
| `AlertDialogContent`     | `<ui-alert-dialog-content>`     | –                                    |
| `AlertDialogTitle`       | `<ui-alert-dialog-title>`       | –                                    |
| `AlertDialogDescription` | `<ui-alert-dialog-description>` | –                                    |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-alert-dialog-trigger > button` (`[data-slot="alert-dialog-trigger"]`): `data-closed` (Present while the dialog is closed, including while it animates out), `data-disabled` (Present when the trigger is disabled), `data-open` (Present while the dialog is open. On a trigger, while it's open from that trigger).
- `ui-alert-dialog-close > button` (`[data-slot="alert-dialog-close"]`): `data-disabled`, `data-pending` (Present on a Close part while its action runs).
- `ui-alert-dialog-backdrop` (`[data-slot="alert-dialog-backdrop"]`): `data-closed` (Present while the dialog is closed, including while it animates out), `data-open` (Present while the dialog is open. On a trigger, while it's open from that trigger), `data-starting-style` (Present for the first frame. Style the state you animate from), `data-ending-style` (Present while the dialog animates out. Style the state you animate to).
- `ui-alert-dialog-content` (`[data-slot="alert-dialog-content"]`): `data-closed` (Present while the dialog is closed, including while it animates out), `data-open` (Present while the dialog is open. On a trigger, while it's open from that trigger), `data-starting-style` (Present for the first frame. Style the state you animate from), `data-ending-style` (Present while the dialog animates out. Style the state you animate to), `data-keyboard` (Present while the on-screen keyboard covers part of the page).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                      | Attribute                 | Type                                      | Default     | What it does                                                                                                                            |
| ---------------------------- | ------------------------- | ----------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-alert-dialog>`          | `container`               | `string`                                  |             | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                            |
|                              | `dismissible`             | `boolean`                                 | `true`      | Whether Escape, an outside press and Android's back gesture can close the dialog.                                                       |
|                              | `persistent-elements`     | `string`                                  |             | Elements that stay usable while the dialog makes the page inert, like a chat launcher or a password manager's button.                   |
|                              | `pending-announcement`    | `string`                                  | `"Loading"` | What screen readers hear once a Close part's action has been running for a second, so a slow action doesn't pass in silence.            |
|                              | `debug`                   | `boolean`                                 |             | Logs every change to the console, with its reason and what caused it.                                                                   |
| `<ui-alert-dialog-trigger>`  | `disabled`                | `boolean`                                 | `false`     | Stops the trigger from opening the dialog.                                                                                              |
|                              | `focusable-when-disabled` | `boolean`                                 | `false`     | Keeps a disabled trigger in the tab order with `aria-disabled` instead of the native attribute, so it can host a tooltip that says why. |
|                              | `shortcut`                | `string`                                  |             | A keyboard shortcut that presses the trigger, like `"mod+k"`.                                                                           |
| `<ui-alert-dialog-close>`    | `value`                   | `string`                                  |             | Reported as `returnValue` in `openchange` and by the controller's `open()`.                                                             |
| `<ui-alert-dialog-shortcut>` | `shortcut`                | `string`                                  |             | The keys to show, like `"mod+s"`.                                                                                                       |
| `<ui-alert-dialog-content>`  | `container`               | `string`                                  |             | Renders the popup into this element instead of in place, like a container inside a shadow root or an iframe.                            |
|                              | `initial-focus`           | `"none" \| string \| "auto" \| "content"` | `"auto"`    | Where focus goes when the dialog opens.                                                                                                 |
|                              | `final-focus`             | `"none" \| string \| "trigger"`           | `"trigger"` | Where focus goes when the dialog closes while focus is inside it.                                                                       |
|                              | `keep-mounted`            | `boolean`                                 | `false`     | Whether the dialog stays in the page, hidden, while closed.                                                                             |
|                              | `inline`                  | `boolean`                                 | `false`     | Renders the dialog and its backdrop where they are in the page instead of above it, so it can stay inside a frame, like an app preview. |
