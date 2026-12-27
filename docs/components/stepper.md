---
title: Stepper
description: "Lead people through a task in steps, like a checkout or an onboarding, with each step a button and the arrow keys between them."
---

# Stepper

<!-- Generated from @ui-sdk/web@0.1.0-beta.26 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/stepper" // registers the elements
import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger
} from "ui-effect-sdk/stepper"
```

Lead people through a task in steps, like a checkout or an onboarding, with each step a button and the arrow keys between them.

Use the following composition to build Stepper:

```text
ui-stepper
├── ui-stepper-list
│   ├── ui-stepper-item
│   │   ├── ui-stepper-trigger
│   │   │   └── ui-stepper-indicator
│   │   ├── ui-stepper-title
│   │   ├── ui-stepper-description
│   │   └── ui-stepper-separator
│   └── ui-stepper-item
├── ui-stepper-panel
├── ui-stepper-previous
└── ui-stepper-next
```

Each `ui-stepper-item` takes a `value`, and the `ui-stepper-panel` with the same `value` shows while that step is current. Every part inside an item is optional. `ui-stepper-separator` is the line to the next step, hidden from screen readers.

## Bindings

| Binding              | Element                    | Controlled by the Model                         |
| -------------------- | -------------------------- | ----------------------------------------------- |
| `Stepper`            | `<ui-stepper>`             | `Stepper.value`: `Schema.NullOr(Schema.String)` |
| `StepperList`        | `<ui-stepper-list>`        | –                                               |
| `StepperItem`        | `<ui-stepper-item>`        | –                                               |
| `StepperTrigger`     | `<ui-stepper-trigger>`     | –                                               |
| `StepperIndicator`   | `<ui-stepper-indicator>`   | –                                               |
| `StepperSeparator`   | `<ui-stepper-separator>`   | –                                               |
| `StepperTitle`       | `<ui-stepper-title>`       | –                                               |
| `StepperDescription` | `<ui-stepper-description>` | –                                               |
| `StepperPanel`       | `<ui-stepper-panel>`       | –                                               |
| `StepperPrevious`    | `<ui-stepper-previous>`    | –                                               |
| `StepperNext`        | `<ui-stepper-next>`        | –                                               |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-stepper`: `data-orientation` (Which way the steps run).
- `ui-stepper-list`: `data-orientation` (Which way the steps run).
- `ui-stepper-item`: `data-complete` (Present on a step before the current one, or one marked `completed`), `data-orientation` (Which way the steps run), `data-current` (Present on the current step), `data-upcoming` (Present on a step after the current one that isn't marked `completed`), `data-disabled` (Present on a step that can't be chosen, disabled or out of reach in a linear stepper, and on Previous or Next when there's no step to move to).
- `ui-stepper-trigger > button`: `data-complete` (Present on a step before the current one, or one marked `completed`), `data-orientation` (Which way the steps run), `data-current` (Present on the current step), `data-upcoming` (Present on a step after the current one that isn't marked `completed`), `data-disabled` (Present on a step that can't be chosen, disabled or out of reach in a linear stepper, and on Previous or Next when there's no step to move to).
- `ui-stepper-indicator`: `data-complete` (Present on a step before the current one, or one marked `completed`), `data-orientation` (Which way the steps run), `data-current` (Present on the current step), `data-upcoming` (Present on a step after the current one that isn't marked `completed`), `data-disabled` (Present on a step that can't be chosen, disabled or out of reach in a linear stepper, and on Previous or Next when there's no step to move to).
- `ui-stepper-separator`: `data-complete` (Present on a step before the current one, or one marked `completed`), `data-orientation` (Which way the steps run), `data-current` (Present on the current step), `data-upcoming` (Present on a step after the current one that isn't marked `completed`), `data-disabled` (Present on a step that can't be chosen, disabled or out of reach in a linear stepper, and on Previous or Next when there's no step to move to).
- `ui-stepper-title`: `data-complete` (Present on a step before the current one, or one marked `completed`), `data-orientation` (Which way the steps run), `data-current` (Present on the current step), `data-upcoming` (Present on a step after the current one that isn't marked `completed`), `data-disabled` (Present on a step that can't be chosen, disabled or out of reach in a linear stepper, and on Previous or Next when there's no step to move to).
- `ui-stepper-description`: `data-complete` (Present on a step before the current one, or one marked `completed`), `data-orientation` (Which way the steps run), `data-current` (Present on the current step), `data-upcoming` (Present on a step after the current one that isn't marked `completed`), `data-disabled` (Present on a step that can't be chosen, disabled or out of reach in a linear stepper, and on Previous or Next when there's no step to move to).
- `ui-stepper-panel`: `data-orientation` (Which way the steps run).
- `ui-stepper-previous > button`: `data-disabled` (Present on a step that can't be chosen, disabled or out of reach in a linear stepper, and on Previous or Next when there's no step to move to).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element              | Attribute      | Type                         | Default        | What it does                                                                                                 |
| -------------------- | -------------- | ---------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------ |
| `<ui-stepper>`       | `orientation`  | `"horizontal" \| "vertical"` | `"horizontal"` | Which arrow keys move between steps: left and right, or up and down.                                         |
|                      | `linear`       | `boolean`                    | `true`         | Whether steps are taken in order.                                                                            |
|                      | `loop`         | `boolean`                    | `true`         | Whether arrow keys wrap from the last step to the first.                                                     |
|                      | `debug`        | `boolean`                    |                | Logs every change to the console, with its reason and what caused it.                                        |
| `<ui-stepper-item>`  | `value`        | `string`                     |                | Names the step.                                                                                              |
|                      | `disabled`     | `boolean`                    |                | Whether the step can't be chosen.                                                                            |
|                      | `completed`    | `boolean`                    |                | Marks a step after the current one as done, which a linear stepper lets people jump past.                    |
| `<ui-stepper-panel>` | `value`        | `string`                     |                | The step whose content this is.                                                                              |
|                      | `keep-mounted` | `boolean`                    | `false`        | Whether the panel stays in the page, hidden, while its step isn't current, so what people typed in it stays. |
