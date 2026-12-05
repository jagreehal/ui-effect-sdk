---
title: Otp Input
description: "Enter a one-time code with support for pasting, autofill, and native form validation."
---

# Otp Input

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/otp-input" // registers the elements
import {
  OtpInput,
  OtpInputControl,
  OtpInputGroup,
  OtpInputSeparator,
  OtpInputSlot
} from "ui-effect-sdk/otp-input"
```

Enter a one-time code with support for pasting, autofill, and native form validation.

Use the following composition to build a `ui-otp-input`:

```text
ui-otp-input
└── ui-otp-input-group
    ├── ui-otp-input-slot
    └── ui-otp-input-slot
```

`ui-otp-input` creates the native input and holds the code. `ui-otp-input-group` lays out a run of slots. Each `ui-otp-input-slot` displays the character at its place among the input's slots, or at its zero-based `index` if you set one. Add `ui-otp-input-separator` between groups when the code is easier to read in sections, like the dash in the example above.

Groups and separators change the presentation of one value. They do not create additional fields or tab stops: the slots display the value of a single native input, which handles selection, paste, undo, form submission, and autofill. It uses `autocomplete="one-time-code"` so supported browsers and password managers can offer a saved or received code.

## Bindings

| Binding             | Element                    | Controlled by the Model           |
| ------------------- | -------------------------- | --------------------------------- |
| `OtpInput`          | `<ui-otp-input>`           | `OtpInput.value`: `Schema.String` |
| `OtpInputControl`   | `<ui-otp-input-control>`   | –                                 |
| `OtpInputGroup`     | `<ui-otp-input-group>`     | –                                 |
| `OtpInputSlot`      | `<ui-otp-input-slot>`      | –                                 |
| `OtpInputSeparator` | `<ui-otp-input-separator>` | –                                 |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-otp-input` (`[data-slot="otp-input"]`): `data-complete` (Present while every slot is filled), `data-filled` (Present while the code holds any character), `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-focused` (Present while the input has focus).
- `ui-otp-input-group` (`[data-slot="otp-input-group"]`): `data-complete` (Present while every slot is filled), `data-filled` (Present while the code holds any character), `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-focused` (Present while the input has focus).
- `ui-otp-input-slot` (`[data-slot="otp-input-slot"]`): `data-filled` (Present while the slot holds a character), `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-active` (Present on the slot typing goes to: the selected character, or the empty slot after the last one. Only while focused), `data-fake-caret` (Present on the active slot while it's empty. Draw a blinking caret in it; the input's own caret is hidden).
- `ui-otp-input-separator` (`[data-slot="otp-input-separator"]`): `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element               | Attribute       | Type                                                  | Default                                  | What it does                                                                                                                                   |
| --------------------- | --------------- | ----------------------------------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-otp-input>`      | `max-length`    | `number`                                              | `6`                                      | How many characters the code has, one slot each.                                                                                               |
|                       | `pattern`       | `"digits" \| "letters" \| "alphanumeric"`             | `"digits"`                               | Which characters it accepts: `"digits"`, `"letters"`, `"alphanumeric"`, or a regular expression each character must match, like `/[A-F0-9]/i`. |
|                       | `input-mode`    | `"none" \| "text" \| "tel" \| "numeric" \| "decimal"` | `"numeric" for digits, "text" otherwise` | The keyboard touch screens show.                                                                                                               |
|                       | `text-align`    | `"center" \| "start" \| "end"`                        | `"start"`                                | Where the invisible input keeps its text and caret.                                                                                            |
|                       | `auto-complete` | `string`                                              | `"one-time-code"`                        | The input's `autocomplete`.                                                                                                                    |
|                       | `disabled`      | `boolean`                                             |                                          | Disables it like a native input: it can't be focused, and isn't submitted.                                                                     |
|                       | `read-only`     | `boolean`                                             |                                          | Makes it read-only: focusable and submitted, but the code can't change.                                                                        |
|                       | `required`      | `boolean`                                             |                                          | Requires a code before the form submits.                                                                                                       |
|                       | `name`          | `string`                                              |                                          | The name it submits the code under.                                                                                                            |
|                       | `form`          | `string`                                              |                                          | The id of a form to belong to, when it isn't inside that form.                                                                                 |
|                       | `debug`         | `boolean`                                             |                                          | Logs every change to the console, with its reason and what caused it.                                                                          |
| `<ui-otp-input-slot>` | `index`         | `number`                                              |                                          | Which character of the code the slot shows, from 0.                                                                                            |
