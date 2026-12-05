---
title: Field
description: "Connect a form control to its label, description, and validation errors."
---

# Field

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/field" // registers the elements
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet
} from "ui-effect-sdk/field"
```

Connect a form control to its label, description, and validation errors.

Use the following composition to build a `ui-field`:

```text
ui-field
├── ui-field-label
├── ui-input
├── ui-field-description
└── ui-field-error
```

Wraps a native &lt;fieldset&gt; and its &lt;legend&gt;, so `disabled` disables every control inside it the way the browser does.

&lt;ui-field&gt; ties the control inside it to its label and messages. The control can be any form control: a native input, or &lt;ui-checkbox&gt; and the others.

## Bindings

| Binding            | Element                  | Controlled by the Model |
| ------------------ | ------------------------ | ----------------------- |
| `Field`            | `<ui-field>`             | –                       |
| `FieldLabel`       | `<ui-field-label>`       | –                       |
| `FieldDescription` | `<ui-field-description>` | –                       |
| `FieldError`       | `<ui-field-error>`       | –                       |
| `FieldSet`         | `<ui-field-set>`         | –                       |
| `FieldLegend`      | `<ui-field-legend>`      | –                       |
| `FieldGroup`       | `<ui-field-group>`       | –                       |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-field` (`[data-slot="field"]`): `data-disabled` (Present when the field is disabled), `data-invalid` (Present while the field shows as invalid: with `invalid`, or once a submit finds the control invalid).
- `ui-field-label` (`[data-slot="field-label"]`): `data-disabled` (Present when the field is disabled), `data-invalid` (Present while the field shows as invalid: with `invalid`, or once a submit finds the control invalid).
- `ui-field-description` (`[data-slot="field-description"]`): `data-disabled` (Present when the field is disabled), `data-invalid` (Present while the field shows as invalid: with `invalid`, or once a submit finds the control invalid).
- `ui-field-error` (`[data-slot="field-error"]`): `data-disabled` (Present when the field is disabled), `data-invalid` (Present while the field shows as invalid: with `invalid`, or once a submit finds the control invalid).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element            | Attribute  | Type                                                                                                                                                                                  | Default | What it does                                                                                                 |
| ------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------ |
| `<ui-field>`       | `name`     | `string`                                                                                                                                                                              |         | The name the control submits under, when the control doesn't set its own.                                    |
|                    | `disabled` | `boolean`                                                                                                                                                                             |         | Disables the control, and marks every part.                                                                  |
|                    | `invalid`  | `boolean`                                                                                                                                                                             |         | Whether the field shows as invalid, when your code decides, like a form library or an error from the server. |
|                    | `debug`    | `boolean`                                                                                                                                                                             |         | Logs every change to the console, with its reason and what caused it.                                        |
| `<ui-field-error>` | `match`    | `boolean \| "valueMissing" \| "rangeUnderflow" \| "rangeOverflow" \| "badInput" \| "customError" \| "typeMismatch" \| "patternMismatch" \| "tooLong" \| "tooShort" \| "stepMismatch"` |         | When this error shows.                                                                                       |
| `<ui-field-set>`   | `disabled` | `boolean`                                                                                                                                                                             |         | Disables every control inside it, except those in its legend, and leaves them out of the form.               |
|                    | `debug`    | `boolean`                                                                                                                                                                             |         | Logs every change to the console, with its reason and what caused it.                                        |
| `<ui-field-group>` | `debug`    | `boolean`                                                                                                                                                                             |         | Logs every change to the console, with its reason and what caused it.                                        |
