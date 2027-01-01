# ui-effect-sdk

## 0.4.1

### Patch Changes

- 6b5170f: A gallery of 174 styled components in shadcn/ui's look, from buttons to a kanban board, each added to your project with the shadcn CLI: https://jagreehal.github.io/ui-effect-sdk/docs/gallery. The skill shows your agent how to name every state in the Model and check `update`'s rules with `Story.explore`.

## 0.4.0

### Minor Changes

- 2dd650c: Bindings for ui-sdk 0.1.0-beta.26: the new `ui-effect-sdk/stepper` entry leads people through a task in steps, with `Stepper.value` bound to the Model, and typing `@` now opens a Trigger Menu inside a Token Input the Model controls. Install `@ui-sdk/web` and `@ui-sdk/core` at 0.1.0-beta.26.

## 0.3.0

### Minor Changes

- 99261fb: Bindings for ui-sdk 0.1.0-beta.25: `DialogViewport` wraps a dialog's content, `MenuArrow` points a menu at its trigger, and `ToastProgress` shows a toast's timer. Install `@ui-sdk/web` and `@ui-sdk/core` at 0.1.0-beta.25.

## 0.2.0

### Minor Changes

- 96f3c05: The skill's recipe for a widget ui-sdk doesn't ship now builds a whole stepper: its primitive, its custom elements and its binding, with what the Model changes inside a primitive. The README, docs and site lead with building your own components with your coding agent.
- 96f3c05: `Autocomplete.text` binds an Autocomplete's text and keeps the caret where someone types, and the suggestions open as they do. `Autocomplete.value` moves the caret to the end after each edit, so keep it for an `update` that refuses text.
  
  The Date Picker page says how `update` closes the calendar when someone picks a day. ui-sdk doesn't once the Model controls `value`.

## 0.1.4

### Patch Changes

- 2a637b8: The styling guide and the skill cover motion: how popups, dialogs and panels open and close with ui-sdk's state attributes, in CSS and Tailwind.

## 0.1.3

### Patch Changes

- b74daac: A new Shop example loads products with queries, adds to a cart with a Command and shows it in a Drawer. The skill covers loading data and setting up DevTools. Built with Effect 4.2.1, where the `effect` peer range now starts.

## 0.1.2

### Patch Changes

- b6f51a6: The skill's new compose-component recipe: your coding agent writes a styled component for any entry, in the app's look, in the same shape as the registry's. Rating, Calendar, File Input and Pagination pages say how to handle their `template` from Effect UI.
- b637bc3: A Registry guide: add Tree, Token Input and Color Picker in shadcn/ui's look with the shadcn CLI, beside shadcn-effect's components.

## 0.1.1

### Patch Changes

- 4fa72c8: The docs and skill show how to turn on the agent skills with `pnpm approve ui-effect-sdk @ui-sdk/core`.

## 0.1.0

### Minor Changes

- 0962850: First release: Effect UI bindings for every `@ui-sdk/web` entry, generated from its manifest, with the Model as the single source of truth for each controlled key. Includes docs, an agent skill, example apps and a docs site.
