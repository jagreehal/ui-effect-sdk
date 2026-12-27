---
title: Toast
description: "<ui-toast-region> shows a toaster's toasts."
---

# Toast

<!-- Generated from @ui-sdk/web@0.1.0-beta.26 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/toast" // registers the elements
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProgress,
  ToastRegion,
  ToastTitle
} from "ui-effect-sdk/toast"
```

&lt;ui-toast-region&gt; shows a toaster's toasts. Place it once. Without children it renders each toast from its data. With a &lt;template&gt; holding a &lt;ui-toast&gt;, it clones that for each toast, and parts without content of their own show the toast's. An empty close button shows the toast's cancel, and hides without one: &lt;ui-toast-region side="bottom" align="end"&gt; &lt;template&gt; &lt;ui-toast class="toast"&gt; &lt;ui-toast-title&gt;&lt;/ui-toast-title&gt; &lt;ui-toast-description&gt;&lt;/ui-toast-description&gt; &lt;ui-toast-action&gt;&lt;button&gt;&lt;/button&gt;&lt;/ui-toast-action&gt; &lt;ui-toast-close&gt;&lt;button&gt;&lt;/button&gt;&lt;/ui-toast-close&gt; &lt;/ui-toast&gt; &lt;/template&gt; &lt;/ui-toast-region&gt;

## Bindings

| Binding            | Element                  | Controlled by the Model |
| ------------------ | ------------------------ | ----------------------- |
| `ToastRegion`      | `<ui-toast-region>`      | –                       |
| `Toast`            | `<ui-toast>`             | –                       |
| `ToastTitle`       | `<ui-toast-title>`       | –                       |
| `ToastDescription` | `<ui-toast-description>` | –                       |
| `ToastProgress`    | `<ui-toast-progress>`    | –                       |
| `ToastAction`      | `<ui-toast-action>`      | –                       |
| `ToastClose`       | `<ui-toast-close>`       | –                       |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-toast-region` (`[data-slot="toast-region"]`): `data-side` (The edge of the viewport the region sits on), `data-align` (Where along that edge), `data-expanded` (Present while the stack is expanded: hovered, focused from the keyboard, or always with `expanded`).
- `ui-toast` (`[data-slot="toast"]`): `data-type` (What the toast is about), `data-front` (Present on the newest toast, in front of a collapsed stack. A closing toast keeps it while it animates out), `data-expanded` (Present while the stack is expanded: hovered, focused from the keyboard, or always with `expanded`), `data-starting-style` (Present for a toast's first frame. Style the state you animate from), `data-ending-style` (Present while a toast animates out. Style the state you animate to), `data-paused` (Present on a toast while its timer is paused: the pointer or keyboard focus is in the region, the page or its window is away, it's being swiped, or one of its actions is pending. Pause a progress animation with it).
- `ui-toast-progress` (`[data-slot="toast-progress"]`): `data-paused` (Present while the toast's timer is paused, and while the toast closes).
- `ui-toast-action` (`[data-slot="toast-action"]`): `data-pending` (Present on an action or close button while its handler's Promise runs).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element             | Attribute              | Type                           | Default                                   | What it does                                                                                                                            |
| ------------------- | ---------------------- | ------------------------------ | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-toast-region>` | `side`                 | `"top" \| "bottom"`            | `"bottom"`                                | The edge of the viewport it sits on.                                                                                                    |
|                     | `align`                | `"center" \| "start" \| "end"` | `"end"`                                   | Where along that edge.                                                                                                                  |
|                     | `max-visible`          | `number`                       | `3`                                       | How many toasts show at once.                                                                                                           |
|                     | `expanded`             | `boolean`                      | `false`                                   | Whether the stack is always expanded.                                                                                                   |
|                     | `shortcut`             | `string`                       | `"F6"`                                    | The key that moves focus into the region and back, like `"F6"` or `"alt+t"`.                                                            |
|                     | `pause-on-hover`       | `boolean`                      | `true`                                    | Whether the pointer resting on the region pauses its toasts' timers.                                                                    |
|                     | `pause-on-window-blur` | `boolean`                      | `true`                                    | Whether the window losing focus, like to another app, pauses the timers.                                                                |
|                     | `pending-announcement` | `string`                       | `"Loading"`                               | What screen readers hear once a toast's action or close button has been pending for a second, so a slow action doesn't pass in silence. |
|                     | `debug`                | `boolean`                      |                                           | Logs every change to the console, with its reason and what caused it.                                                                   |
| `<ui-toast-action>` | `dismiss`              | `boolean`                      | `the toast's `action.dismiss`, else true` | Whether pressing it dismisses the toast.                                                                                                |
