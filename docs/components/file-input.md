---
title: File Input
description: "Choose, drop, or paste files, validate them, and submit them with a form."
---

# File Input

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/file-input" // registers the elements
import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger
} from "ui-effect-sdk/file-input"
```

Choose, drop, or paste files, validate them, and submit them with a form.

Use the following composition to build a `ui-file-input`:

```text
ui-file-input
├── ui-file-input-trigger
│   └── button
├── ui-file-input-dropzone
└── ui-file-input-list
    └── template
        └── ui-file-input-item
            └── ui-file-input-item-remove
                └── button
```

The trigger wraps a native button that opens the system file picker. The drop zone takes files that are dropped on it or pasted while focus is inside it; keep a trigger beside it for people using a keyboard. The list copies the item in its `<template>` once for each file, and an item's `file` property holds its file; elements in the item with `data-file="name"`, `"size"`, `"type"` or `"path"` show that about the file. A remove button wraps a native button that removes its item's file.

**In Effect UI:** the children of `h.el("template")` land on the template element, not in its `content`, so ui-sdk never copies them. Render the copies yourself where the element reuses the ones it finds (a Rating's stars: one `RatingItem` per star, each with a `.key`), or leave the template out where the element has a default (a Calendar's `CalendarGrid`).

## Bindings

| Binding               | Element                       | Controlled by the Model      |
| --------------------- | ----------------------------- | ---------------------------- |
| `FileInput`           | `<ui-file-input>`             | `FileInput.value(schema, …)` |
| `FileInputTrigger`    | `<ui-file-input-trigger>`     | –                            |
| `FileInputDropzone`   | `<ui-file-input-dropzone>`    | –                            |
| `FileInputList`       | `<ui-file-input-list>`        | –                            |
| `FileInputItem`       | `<ui-file-input-item>`        | –                            |
| `FileInputItemRemove` | `<ui-file-input-item-remove>` | –                            |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-file-input` (`[data-slot="file-input"]`): `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-required` (Present when a file is required), `data-dragging` (Present while files are dragged over one of its drop zones).
- `ui-file-input-dropzone` (`[data-slot="file-input-dropzone"]`): `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-dragging` (Present while files are dragged over the zone, or the window with `target="document"`), `data-drag-accept` (Present while dragged files look acceptable, from their types and count), `data-drag-reject` (Present while a dragged file has a type `accept` rules out, or there are too many).
- `ui-file-input-list` (`[data-slot="file-input-list"]`): `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`), `data-required` (Present when a file is required).
- `ui-file-input-item` (`[data-slot="file-input-item"]`): `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`).
- `ui-file-input-item-remove` (`[data-slot="file-input-item-remove"]`): `data-disabled` (Present when disabled, by its own prop or a `<fieldset>`).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                    | Attribute      | Type                                 | Default     | What it does                                                                                                                                                                                           |
| -------------------------- | -------------- | ------------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `<ui-file-input>`          | `accept`       | `string`                             |             | The files to accept, like the `accept` attribute: MIME types (`"image/png"`), wildcards (`"image/*"`) and extensions (`".pdf"`), in a comma-separated string or an array.                              |
|                            | `max-files`    | `number`                             |             | The most files accepted at a time.                                                                                                                                                                     |
|                            | `max-size`     | `number`                             |             | The largest size accepted, in bytes.                                                                                                                                                                   |
|                            | `min-size`     | `number`                             |             | The smallest size accepted, in bytes.                                                                                                                                                                  |
|                            | `multiple`     | `boolean`                            | `false`     | Holds more than one file.                                                                                                                                                                              |
|                            | `directory`    | `boolean`                            |             | Picks a whole folder, with every file inside it.                                                                                                                                                       |
|                            | `capture`      | `boolean \| "user" \| "environment"` |             | Opens the camera on phones instead of the files: `"user"` for the front camera, `"environment"` for the back one, or `true` for the default one.                                                       |
|                            | `name`         | `string`                             |             | The name the files submit under.                                                                                                                                                                       |
|                            | `form`         | `string`                             |             | The id of a form to belong to, when it isn't inside that form.                                                                                                                                         |
|                            | `required`     | `boolean`                            |             | Blocks form submission until it holds a file, with the browser's own message.                                                                                                                          |
|                            | `disabled`     | `boolean`                            |             | Disables it like a native control: the trigger can't be focused or used, drops and pastes are ignored, and nothing is submitted.                                                                       |
|                            | `debug`        | `boolean`                            |             | Logs every change to the console, with its reason and what caused it.                                                                                                                                  |
| `<ui-file-input-dropzone>` | `target`       | `"document" \| "element"`            | `"element"` | Where it takes drops.                                                                                                                                                                                  |
|                            | `paste-target` | `string`                             |             | Somewhere else to take pasted files from, on top of pastes while focus is inside the zone: `"document"`, an element, a CSS selector, or a function that returns an element, like a prompt's text area. |
