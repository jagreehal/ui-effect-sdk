---
title: Textarea
description: "<ui-input> and <ui-textarea> wrap a native field."
---

# Textarea

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/textarea" // registers the elements
import { Textarea } from "ui-effect-sdk/textarea"
```

&lt;ui-input&gt; and &lt;ui-textarea&gt; wrap a native field. They mark it `data-filled` and fire `valuechange` with a reason. Put them in a &lt;ui-field&gt; to wire the field to its label and messages.

## Bindings

| Binding    | Element         | Controlled by the Model                     |
| ---------- | --------------- | ------------------------------------------- |
| `Textarea` | `<ui-textarea>` | `Textarea.text`, with a native `<textarea>` |

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element         | Attribute         | Type                     | Default | What it does                                                                                                |
| --------------- | ----------------- | ------------------------ | ------- | ----------------------------------------------------------------------------------------------------------- |
| `<ui-textarea>` | `default-value`   | `string`                 |         | The value it starts with.                                                                                   |
|                 | `auto-resize`     | `boolean`                | `false` | Grows and shrinks with the text.                                                                            |
|                 | `submit-shortcut` | `"enter" \| "mod+enter"` |         | Which keys submit: `"enter"`, with Shift+Enter for a new line, or `"mod+enter"`, with Enter for a new line. |
|                 | `debug`           | `boolean`                |         | Logs every change to the console, with its reason and what caused it.                                       |

## Example

In the ui-effect-sdk repository: `example/src/Preferences.ts`.
