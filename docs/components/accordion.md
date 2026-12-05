---
title: Accordion
description: "Show and hide sections of content from their headings."
---

# Accordion

<!-- Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/accordion" // registers the elements
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger
} from "ui-effect-sdk/accordion"
```

Show and hide sections of content from their headings.

Use the following composition to build a `ui-accordion`:

```text
ui-accordion
├── ui-accordion-item
│   ├── ui-accordion-header
│   │   └── h3
│   │       └── ui-accordion-trigger
│   │           └── button
│   └── ui-accordion-panel
└── ui-accordion-item
    ├── ui-accordion-header
    │   └── h3
    │       └── ui-accordion-trigger
    │           └── button
    └── ui-accordion-panel
```

Give every item a unique `value`. Put its trigger inside a heading, then add the panel it opens. The accordion's value is always an array of open item values, even when only one can be open.

The header wraps your heading and the trigger wraps your button. Use a heading level that fits the surrounding document. Tab moves between triggers; Enter or Space opens and closes their panels. Arrow keys, Home and End do nothing here: the APG removed them from the pattern, and a screen reader’s heading navigation already reaches each trigger.

## Bindings

| Binding            | Element                  | Controlled by the Model                          |
| ------------------ | ------------------------ | ------------------------------------------------ |
| `Accordion`        | `<ui-accordion>`         | `Accordion.value`: `Schema.Array(Schema.String)` |
| `AccordionItem`    | `<ui-accordion-item>`    | –                                                |
| `AccordionHeader`  | `<ui-accordion-header>`  | –                                                |
| `AccordionTrigger` | `<ui-accordion-trigger>` | –                                                |
| `AccordionPanel`   | `<ui-accordion-panel>`   | –                                                |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-accordion` (`[data-slot="accordion"]`): `data-disabled` (Present when the whole accordion is disabled).
- `ui-accordion-item` (`[data-slot="accordion-item"]`): `data-open` (Present while the item is open), `data-closed` (Present while the item is closed, including while its panel animates out), `data-disabled` (Present when the item can't open or close).
- `ui-accordion-header > h3` (`[data-slot="accordion-header"]`): `data-open` (Present while the item is open), `data-closed` (Present while the item is closed, including while its panel animates out), `data-disabled` (Present when the item can't open or close).
- `ui-accordion-trigger > button` (`[data-slot="accordion-trigger"]`): `data-open` (Present while the item is open), `data-closed` (Present while the item is closed, including while its panel animates out), `data-disabled` (Present when the item can't open or close).
- `ui-accordion-panel` (`[data-slot="accordion-panel"]`): `data-open` (Present while the item is open), `data-closed` (Present while the item is closed, including while its panel animates out), `data-disabled` (Present when the item can't open or close), `data-starting-style` (Present for a panel's first frame. Style the state you animate from), `data-ending-style` (Present while a panel animates closed. Style the state you animate to).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                  | Attribute            | Type      | Default | What it does                                                                                                                 |
| ------------------------ | -------------------- | --------- | ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `<ui-accordion>`         | `multiple`           | `boolean` | `false` | Whether several items can be open at once.                                                                                   |
|                          | `collapsible`        | `boolean` | `true`  | Whether the open item can close when only one may be open.                                                                   |
|                          | `disabled`           | `boolean` | `false` | Stops every item from opening or closing.                                                                                    |
|                          | `keep-mounted`       | `boolean` | `false` | Whether closed panels stay in the page, hidden.                                                                              |
|                          | `hidden-until-found` | `boolean` | `false` | Keeps closed panels in the page as `hidden="until-found"`, so the browser's find in page can match their text and open them. |
|                          | `debug`              | `boolean` |         | Logs every change to the console, with its reason and what caused it.                                                        |
| `<ui-accordion-item>`    | `value`              | `string`  |         | Identifies the item.                                                                                                         |
|                          | `disabled`           | `boolean` | `false` | Stops the item from opening or closing.                                                                                      |
| `<ui-accordion-trigger>` | `disabled`           | `boolean` | `false` | Stops this trigger from opening or closing the item.                                                                         |
| `<ui-accordion-panel>`   | `keep-mounted`       | `boolean` |         | Whether the panel stays in the page, hidden, while closed.                                                                   |
|                          | `hidden-until-found` | `boolean` |         | Whether the panel stays findable with `hidden="until-found"` while closed.                                                   |

## Example

In the ui-effect-sdk repository: `example/src/Combos.ts`, `example/src/Preferences.ts`.
