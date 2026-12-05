---
title: Avatar
description: "Show an image with a fallback while it loads or if it fails."
---

# Avatar

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/avatar" // registers the elements
import { Avatar, AvatarFallback } from "ui-effect-sdk/avatar"
```

Show an image with a fallback while it loads or if it fails.

Use the following composition to build a `ui-avatar`:

```text
ui-avatar
├── img
└── ui-avatar-fallback
```

- `ui-avatar` shares the image's loading state with its parts.
- A direct-child `img` supplies the image. There is no image custom element.
- `ui-avatar-fallback` shows when no image is loaded.

The image is a real `img`, including in server markup. The browser can start fetching it before the elements upgrade. The fallback stays visible until the image loads; if loading fails, the fallback remains.

## Bindings

| Binding          | Element                | Controlled by the Model |
| ---------------- | ---------------------- | ----------------------- |
| `Avatar`         | `<ui-avatar>`          | –                       |
| `AvatarFallback` | `<ui-avatar-fallback>` | –                       |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-avatar` (`[data-slot="avatar"]`): `data-loading-status` (Where the image is: no image yet, loading, loaded, or failed).
- `ui-avatar-fallback` (`[data-slot="avatar-fallback"]`): `data-loading-status` (Where the image is: no image yet, loading, loaded, or failed).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                | Attribute | Type      | Default | What it does                                                                                                                 |
| ---------------------- | --------- | --------- | ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `<ui-avatar>`          | `debug`   | `boolean` |         | Logs every change to the console, with its reason and what caused it.                                                        |
| `<ui-avatar-fallback>` | `delay`   | `number`  | `0`     | How long to wait, in milliseconds, before showing the fallback, so a fast image appears without the fallback flashing first. |
