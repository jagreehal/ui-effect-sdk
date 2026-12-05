---
title: Password Input
description: "Enter a password, show or hide it, and use it in a native form."
---

# Password Input

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/password-input" // registers the elements
import {
  PasswordInput,
  PasswordInputToggle
} from "ui-effect-sdk/password-input"
```

Enter a password, show or hide it, and use it in a native form.

Use the following composition to build a `ui-password-input`:

```text
ui-password-input
├── input
└── ui-password-input-toggle
    └── button
```

`ui-password-input` holds the value and visibility state. It connects to your native input and to the button inside `ui-password-input-toggle`. The toggle switches the input between `password` and `text`, and its button is a `type="button"`, so pressing Enter in the input still submits the form.

Put form options such as `name`, `form`, `required`, `disabled`, and `read-only` on `ui-password-input`. Put other native input attributes, such as `autocomplete`, `placeholder` or `id`, on the `<input>`.

## Bindings

| Binding               | Element                      | Controlled by the Model                                                                    |
| --------------------- | ---------------------------- | ------------------------------------------------------------------------------------------ |
| `PasswordInput`       | `<ui-password-input>`        | `PasswordInput.visible`: `Schema.Boolean`<br>`PasswordInput.text`, with a native `<input>` |
| `PasswordInputToggle` | `<ui-password-input-toggle>` | –                                                                                          |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-password-input` (`[data-slot="password-input"]`): `data-visible` (Present while the password is shown, so the field is a text field), `data-filled` (Present while the field holds any text), `data-disabled` (Present when disabled, by its own prop, a Field or a `<fieldset>`), `data-readonly` (Present when the field is read-only), `data-required` (Present when a password is required), `data-capslock` (Present while Caps Lock is on and the field has focus).
- `ui-password-input-toggle > button` (`[data-slot="password-input-toggle"]`): `data-visible` (Present while the password is shown, so the field is a text field), `data-filled` (Present while the field holds any text), `data-disabled` (Present when disabled, by its own prop, a Field or a `<fieldset>`), `data-readonly` (Present when the field is read-only), `data-required` (Present when a password is required), `data-capslock` (Present while Caps Lock is on and the field has focus).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element               | Attribute       | Type      | Default | What it does                                                          |
| --------------------- | --------------- | --------- | ------- | --------------------------------------------------------------------- |
| `<ui-password-input>` | `default-value` | `string`  |         | The value it starts with.                                             |
|                       | `name`          | `string`  |         | The name the password submits under.                                  |
|                       | `form`          | `string`  |         | The id of the form the field belongs to, when it isn't inside it.     |
|                       | `required`      | `boolean` |         | Whether a password is required to submit the form.                    |
|                       | `disabled`      | `boolean` |         | Disables the field and the toggle.                                    |
|                       | `read-only`     | `boolean` |         | Makes the field read-only.                                            |
|                       | `debug`         | `boolean` |         | Logs every change to the console, with its reason and what caused it. |
