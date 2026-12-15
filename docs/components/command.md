---
title: Command
description: "Search commands, run actions, and open pages of more choices."
---

# Command

<!-- Generated from @ui-sdk/web@0.1.0-beta.25 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/command" // registers the elements
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandItemText,
  CommandList,
  CommandPage,
  CommandSeparator,
  CommandShortcut,
  CommandStatus
} from "ui-effect-sdk/command"
```

Search commands, run actions, and open pages of more choices.

Use the following composition to build a `ui-command`:

```text
ui-command
├── ui-command-input
│   └── input
├── ui-command-empty
└── ui-command-list
    ├── ui-command-item
    └── ui-command-item
```

Give the input an accessible name and each command a unique value. `ui-command-input` wraps a native input. Keep empty and status messages outside the list, which holds commands and groups. The `action` event reports the value of the command that ran in `event.detail.value`; use it to perform the action.

Use `ui-command-group` and `ui-command-group-label` to name related commands, with a `ui-command-separator` between groups. Groups and separators disappear when filtering leaves them empty.

## Bindings

| Binding             | Element                    | Controlled by the Model                        |
| ------------------- | -------------------------- | ---------------------------------------------- |
| `Command`           | `<ui-command>`             | `Command.pages`: `Schema.Array(Schema.String)` |
| `CommandInput`      | `<ui-command-input>`       | –                                              |
| `CommandList`       | `<ui-command-list>`        | –                                              |
| `CommandItemText`   | `<ui-command-item-text>`   | –                                              |
| `CommandItem`       | `<ui-command-item>`        | –                                              |
| `CommandShortcut`   | `<ui-command-shortcut>`    | –                                              |
| `CommandPage`       | `<ui-command-page>`        | –                                              |
| `CommandItemIcon`   | `<ui-command-item-icon>`   | –                                              |
| `CommandGroup`      | `<ui-command-group>`       | –                                              |
| `CommandGroupLabel` | `<ui-command-group-label>` | –                                              |
| `CommandSeparator`  | `<ui-command-separator>`   | –                                              |
| `CommandEmpty`      | `<ui-command-empty>`       | –                                              |
| `CommandStatus`     | `<ui-command-status>`      | –                                              |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-command` (`[data-slot="command"]`): `data-loading` (Present while results load, with `status="loading"`), `data-modality` (Whether the keyboard or a pointer is in use, for focus styles).
- `ui-command-list` (`[data-slot="command-list"]`): `data-has-icons` (Present while any command inside holds an icon part, so items without one can line up).
- `ui-command-item-text` (`[data-slot="command-item-text"]`): `data-matched` (Present on a command's text while the search matched part of it, which is marked).
- `ui-command-item` (`[data-slot="command-item"]`): `data-disabled` (Present when the command can't run. Arrow keys skip it), `data-highlighted` (Present on the highlighted command, which Enter runs. Focus stays in the field), `data-pending` (Present while the Promise the command's `onSelect` or `onAction` returned is running), `data-has-icon` (Present on a command while it holds an icon part).
- `ui-command-item-icon` (`[data-slot="command-item-icon"]`): `data-mirror` (Present on an icon that flips in right-to-left text, with `mirror`).
- `ui-command-empty` (`[data-slot="command-empty"]`): `data-loading` (Present while results load, with `status="loading"`), `data-empty` (Present while no command matches).
- `ui-command-status` (`[data-slot="command-status"]`): `data-loading` (Present while results load, with `status="loading"`).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                  | Attribute              | Type                                             | Default     | What it does                                                                                                                                                       |
| ------------------------ | ---------------------- | ------------------------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `<ui-command>`           | `value`                | `string`                                         |             | The highlighted command's value.                                                                                                                                   |
|                          | `default-value`        | `string`                                         |             | The command highlighted at first, when uncontrolled.                                                                                                               |
|                          | `query`                | `string`                                         |             | The search text, which filters the commands.                                                                                                                       |
|                          | `default-query`        | `string`                                         |             | The search text at first, when uncontrolled.                                                                                                                       |
|                          | `pending-announcement` | `string`                                         | `"Loading"` | What screen readers hear once a command has been pending for a second, so a slow action doesn't pass in silence.                                                   |
|                          | `filter`               | `false \| "startsWith" \| "contains" \| "fuzzy"` | `"fuzzy"`   | How typing narrows the list: `"fuzzy"` keeps commands with the text's letters in order, best matches first; `"contains"` and `"startsWith"` match the text itself. |
|                          | `auto-highlight`       | `boolean`                                        | `true`      | Whether the first command is highlighted while nothing else is, and the best match as the user types, so Enter runs it.                                            |
|                          | `loop`                 | `boolean`                                        | `true`      | Whether arrow keys wrap from the last command to the first.                                                                                                        |
|                          | `status`               | `"error" \| "idle" \| "loading"`                 | `"idle"`    | Whether results are loading or failed, for the empty and status parts.                                                                                             |
|                          | `debug`                | `boolean`                                        |             | Logs every change to the console, with its reason and what caused it.                                                                                              |
| `<ui-command-item>`      | `value`                | `string`                                         |             | Passed to `action` and `valuechange`, and identifies the command.                                                                                                  |
|                          | `label`                | `string`                                         |             | The text the search matches, when the content isn't plain text.                                                                                                    |
|                          | `keywords`             | `string`                                         |             | More words the search matches.                                                                                                                                     |
|                          | `disabled`             | `boolean`                                        |             | Keeps the command from running.                                                                                                                                    |
|                          | `shortcut`             | `string`                                         |             | A keyboard shortcut that runs the command while it's in the page, like `"mod+p"`.                                                                                  |
|                          | `page`                 | `string`                                         |             | The page choosing this command opens, by the `value` of a `CommandPage`.                                                                                           |
|                          | `index`                | `number`                                         |             | The command's position among all visible commands, for virtualized lists that render only some.                                                                    |
| `<ui-command-shortcut>`  | `shortcut`             | `string`                                         |             | The keys to show, like `"mod+p"`.                                                                                                                                  |
| `<ui-command-page>`      | `value`                | `string`                                         |             | The page's name, which a command's `page` opens.                                                                                                                   |
| `<ui-command-item-icon>` | `mirror`               | `boolean`                                        | `false`     | Flips the icon horizontally in right-to-left text, for icons that point a way, like arrows and chevrons.                                                           |

## Example

In the ui-effect-sdk repository: `example/src/Schedule.ts`.
