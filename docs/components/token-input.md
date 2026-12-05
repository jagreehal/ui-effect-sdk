---
title: Token Input
description: "Mix editable text with tokens for files, people, tags, and other references."
---

# Token Input

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/token-input" // registers the elements
import {
  TokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove
} from "ui-effect-sdk/token-input"
```

Mix editable text with tokens for files, people, tags, and other references.

Use the following composition to build a `ui-token-input`:

```text
ui-token-input
├── ui-token-input-editor
└── ui-trigger-menu
```

And for each token, inside a `<template>`:

```text
ui-token-input-token
└── ui-token-input-token-remove
```

`ui-token-input` holds the value, and `ui-token-input-editor` is the text people edit. A Trigger Menu inside it suggests tokens when someone types `@`, `/`, or another trigger. Put a `<template>` inside it, or set its `renderToken` property, to give each token your own markup.

## Bindings

| Binding                 | Element                         | Controlled by the Model       |
| ----------------------- | ------------------------------- | ----------------------------- |
| `TokenInput`            | `<ui-token-input>`              | `TokenInput.value(schema, …)` |
| `TokenInputEditor`      | `<ui-token-input-editor>`       | –                             |
| `TokenInputToken`       | `<ui-token-input-token>`        | –                             |
| `TokenInputTokenRemove` | `<ui-token-input-token-remove>` | –                             |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-token-input-editor` (`[data-slot="token-input-editor"]`): `data-empty` (Present while the input holds nothing. Show the placeholder with it), `data-disabled` (Present when the input is disabled, by its own prop, a field or a `<fieldset>`), `data-readonly` (Present when the input is read-only).
- `ui-token-input-token` (`[data-slot="token-input-token"]`): `data-token-type` (The token's type, like `file` or `mention`. Also on its host), `data-pending` (Present while the token loads. Also on its host), `data-disabled` (Present when the input is disabled, by its own prop, a field or a `<fieldset>`), `data-readonly` (Present when the input is read-only), `data-slot`, `data-selected` (Present while the token is in the selection, or selected for removal. Also on its host), `data-unresolved` (Present while the token needs the user, like an ambiguous mention. Also on its host).
- `ui-token-input-token-remove` (`[data-slot="token-input-token-remove"]`): `data-disabled` (Present when the input is disabled, by its own prop, a field or a `<fieldset>`), `data-readonly` (Present when the input is read-only).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                         | Attribute         | Type                              | Default   | What it does                                                                                                                                                |
| ------------------------------- | ----------------- | --------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-token-input>`              | `submit-shortcut` | `"enter" \| "mod+enter"`          | `"enter"` | Which keys submit: `"enter"`, with Shift+Enter for a new line, or `"mod+enter"`, with Enter for a new line, which many Japanese and Chinese writers prefer. |
|                                 | `token-deletion`  | `"select" \| "whole" \| "revert"` | `"whole"` | How Backspace and Delete treat a token next to the caret.                                                                                                   |
|                                 | `copy`            | `"label" \| "codec"`              | `"codec"` | What copying writes as plain text: `"codec"` keeps tokens through any app that pastes text, `"label"` writes what people read.                              |
|                                 | `disabled`        | `boolean`                         |           | Disables the input: it can't be focused or changed, and isn't submitted.                                                                                    |
|                                 | `read-only`       | `boolean`                         |           | Keeps the input focusable and submitted, but stops changes.                                                                                                 |
|                                 | `required`        | `boolean`                         |           | Blocks form submission while the input is empty.                                                                                                            |
|                                 | `name`            | `string`                          |           | The name the codec text submits under.                                                                                                                      |
|                                 | `form`            | `string`                          |           | The id of a form to belong to, when the input isn't inside it.                                                                                              |
|                                 | `debug`           | `boolean`                         |           | Logs every change to the console, with its reason and what caused it.                                                                                       |
| `<ui-token-input-editor>`       | `placeholder`     | `string`                          |           | Text shown while the input is empty, through `aria-placeholder`.                                                                                            |
| `<ui-token-input-token>`        | `token`           | `string`                          |           | The id of the token it shows.                                                                                                                               |
| `<ui-token-input-token-remove>` | `token`           | `string`                          |           | The id of the token it shows.                                                                                                                               |

## Example

In the ui-effect-sdk repository: `example/src/Schedule.ts`, `example/src/token-input.ts`.
