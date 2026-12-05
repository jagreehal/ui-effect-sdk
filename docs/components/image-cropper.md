---
title: Image Cropper
description: "Choose the part of an image to keep by moving and resizing a selection, or by panning and zooming the image under it."
---

# Image Cropper

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/image-cropper" // registers the elements
import {
  ImageCropper,
  ImageCropperFlip,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
  ImageCropperZoom
} from "ui-effect-sdk/image-cropper"
```

Choose the part of an image to keep by moving and resizing a selection, or by panning and zooming the image under it.

Use the following composition to build a `ui-image-cropper`:

```text
ui-image-cropper
├── ui-image-cropper-viewport
│   ├── ui-image-cropper-image
│   ├── ui-image-cropper-selection
│   │   └── ui-image-cropper-grid
│   └── ui-image-cropper-handle
├── ui-image-cropper-zoom
├── ui-image-cropper-rotate
└── ui-image-cropper-flip
```

- **ui-image-cropper** holds the crop and the image's `src`, and is a group around the parts.
- **ui-image-cropper-viewport** is the area the image shows in. Give it a size, and its padding keeps the image off its edges.
- **ui-image-cropper-image** wraps your `<img>`, with its `alt`, and turns and flips it.
- **ui-image-cropper-selection** shows the crop over the image. It's a slider you drag or move with the arrow keys.
- **ui-image-cropper-grid** draws lines across the selection, in thirds, for you to style.
- **ui-image-cropper-handle** resizes the selection from one edge or corner, its `position`, like `"se"` for the bottom right. It goes beside the selection, not inside it, and sits on its edge or corner.
- **ui-image-cropper-zoom** wraps a range input from 1, the largest crop, to `max-zoom`.
- **ui-image-cropper-rotate** turns the image a quarter clockwise.
- **ui-image-cropper-flip** mirrors the image left to right, or top to bottom with `direction="vertical"`.

The viewport, image and selection are needed. The rest are optional. The zoom, rotate and flip use the `<input>` or `<button>` you put inside them, or make one.

## Bindings

| Binding                 | Element                        | Controlled by the Model        |
| ----------------------- | ------------------------------ | ------------------------------ |
| `ImageCropper`          | `<ui-image-cropper>`           | `ImageCropper.crop(schema, …)` |
| `ImageCropperViewport`  | `<ui-image-cropper-viewport>`  | –                              |
| `ImageCropperImage`     | `<ui-image-cropper-image>`     | –                              |
| `ImageCropperSelection` | `<ui-image-cropper-selection>` | –                              |
| `ImageCropperGrid`      | `<ui-image-cropper-grid>`      | –                              |
| `ImageCropperHandle`    | `<ui-image-cropper-handle>`    | –                              |
| `ImageCropperZoom`      | `<ui-image-cropper-zoom>`      | –                              |
| `ImageCropperRotate`    | `<ui-image-cropper-rotate>`    | –                              |
| `ImageCropperFlip`      | `<ui-image-cropper-flip>`      | –                              |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-image-cropper`: `data-mode` (How the crop changes), `data-shape` (The selection's shape), `data-loading` (Present until the image loads, while nothing can change), `data-disabled` (Present when the cropper is disabled), `data-error` (Present when the image failed to load), `data-dragging` (Present while a pointer drags the selection, the image or, on a handle, that handle. Show the grid with it).
- `ui-image-cropper-viewport`: `data-mode` (How the crop changes), `data-shape` (The selection's shape), `data-loading` (Present until the image loads, while nothing can change), `data-disabled` (Present when the cropper is disabled), `data-error` (Present when the image failed to load), `data-dragging` (Present while a pointer drags the selection, the image or, on a handle, that handle. Show the grid with it).
- `ui-image-cropper-image > img`: `data-mode` (How the crop changes), `data-shape` (The selection's shape), `data-loading` (Present until the image loads, while nothing can change), `data-disabled` (Present when the cropper is disabled), `data-error` (Present when the image failed to load).
- `ui-image-cropper-selection`: `data-mode` (How the crop changes), `data-shape` (The selection's shape), `data-loading` (Present until the image loads, while nothing can change), `data-disabled` (Present when the cropper is disabled), `data-error` (Present when the image failed to load), `data-dragging` (Present while a pointer drags the selection, the image or, on a handle, that handle. Show the grid with it).
- `ui-image-cropper-grid`: `data-mode` (How the crop changes), `data-shape` (The selection's shape), `data-loading` (Present until the image loads, while nothing can change), `data-disabled` (Present when the cropper is disabled), `data-error` (Present when the image failed to load), `data-dragging` (Present while a pointer drags the selection, the image or, on a handle, that handle. Show the grid with it).
- `ui-image-cropper-handle`: `data-position` (The edge or corner the handle resizes), `data-mode` (How the crop changes), `data-shape` (The selection's shape), `data-loading` (Present until the image loads, while nothing can change), `data-disabled` (Present when the cropper is disabled), `data-error` (Present when the image failed to load), `data-dragging` (Present while a pointer drags the selection, the image or, on a handle, that handle. Show the grid with it).
- `ui-image-cropper-zoom`: `data-mode` (How the crop changes), `data-shape` (The selection's shape), `data-loading` (Present until the image loads, while nothing can change), `data-disabled` (Present when the cropper is disabled), `data-error` (Present when the image failed to load).
- `ui-image-cropper-rotate`: `data-mode` (How the crop changes), `data-shape` (The selection's shape), `data-loading` (Present until the image loads, while nothing can change), `data-disabled` (Present when the cropper is disabled), `data-error` (Present when the image failed to load).
- `ui-image-cropper-flip`: `data-direction` (Which way the button mirrors the image), `data-mode` (How the crop changes), `data-shape` (The selection's shape), `data-loading` (Present until the image loads, while nothing can change), `data-disabled` (Present when the cropper is disabled), `data-error` (Present when the image failed to load).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                     | Attribute      | Type                                                       | Default        | What it does                                                                               |
| --------------------------- | -------------- | ---------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------ |
| `<ui-image-cropper>`        | `src`          | `string`                                                   |                | The image's URL, like an object URL for a file someone picked.                             |
|                             | `mode`         | `"frame" \| "box"`                                         | `"box"`        | `"box"` moves and resizes a selection over the whole image.                                |
|                             | `aspect-ratio` | `number`                                                   |                | Keeps the crop's width over its height, like `1` for a square or `16 / 9`.                 |
|                             | `shape`        | `"circle" \| "rectangle"`                                  | `"rectangle"`  | The selection's shape, as `data-shape`.                                                    |
|                             | `min-width`    | `number`                                                   | `1`            | The narrowest the crop gets, in image pixels.                                              |
|                             | `min-height`   | `number`                                                   | `1`            | The shortest the crop gets, in image pixels.                                               |
|                             | `max-zoom`     | `number`                                                   | `10`           | How far the crop magnifies the image, where 1 is the largest crop the image allows.        |
|                             | `disabled`     | `boolean`                                                  |                | Stops every change: the selection can't be focused, and the buttons and zoom are disabled. |
|                             | `debug`        | `boolean`                                                  |                | Logs every change to the console, with its reason and what caused it.                      |
| `<ui-image-cropper-handle>` | `position`     | `"s" \| "e" \| "n" \| "w" \| "ne" \| "nw" \| "se" \| "sw"` |                | The edge or corner it resizes, like `"nw"` for the top left corner.                        |
| `<ui-image-cropper-flip>`   | `direction`    | `"horizontal" \| "vertical"`                               | `"horizontal"` | Which way it mirrors the image.                                                            |
