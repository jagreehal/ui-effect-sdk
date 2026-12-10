# Building on ui-effect-sdk

ui-effect-sdk is the glue between Effect UI and ui-sdk. Each `ui-effect-sdk/<entry>`
module binds one `@ui-sdk/web` entry to Effect UI. Build your components on
these bindings. ui-sdk already handles keyboard, focus, ARIA, popups and the
agent bridge, so your code adds state, markup and styles.

Read first: `docs/getting-started.md`, `docs/controlling-state.md`, and the
entry's page in `docs/components/<entry>.md` (its bindings, the keys the
Model controls, its composition and its styling hooks). The docs site serves
all of it as one file at `/llms-full.txt`.

The `ui-effect-sdk` skill walks through building, agents, styling and
testing: `skills/ui-effect-sdk/SKILL.md`, installed at
`node_modules/ui-effect-sdk/skills/ui-effect-sdk/SKILL.md`. Working on this
repo itself? `.agents/skills/README.md` lists its contributor skills.

## Setup

Install it from npm with ui-sdk and Effect:

```sh
pnpm add effect@^4.2.1 @ui-sdk/web@0.1.0-beta.24 @ui-sdk/core@0.1.0-beta.24 ui-effect-sdk
```

Import each entry once at your app's entry point, `import "@ui-sdk/web/select"`,
to define its elements. With server rendering, import them after
`HtmlHydrate.hydrate` starts (`docs/server-rendering.md`).

## Conventions

- **The Model holds the state.** Bind each key with its combinator:
  `Select(h).pipe(Select.value(Role, model.role, (role, { source }) => Msg.ChoseRole({ role, source })))`.
  Your `update` decides. Return the Model unchanged to refuse a change.
- **Messages name what happened**, in the past tense: `ChoseRole`,
  `ToggledNotifications`. Carry `source` when `update` treats agents
  differently.
- **Untyped values take a Schema**: Select, Combobox, Calendar, Date Picker,
  Listbox and Token Input. `.as(schema, ...)` narrows a typed key, like a
  one-thumb Slider's `number | number[]`.
- **Autocomplete** text takes `Autocomplete.text`, which keeps the caret. Keep
  `Autocomplete.value` for an `update` that refuses text.
- **Text fields** (`Input`, `PasswordInput`, `Textarea`) take their native
  control: `Input.text(h, { input: h.input, value, onChange })`.
- **Compose the parts in ui-sdk's order.** Each component page shows the tree,
  such as `ui-select > ui-select-trigger > button`.
- **Style with the state attributes** each page lists under Styling hooks
  (`data-checked`, `data-open`, `data-highlighted`, ...), in CSS or Tailwind.
  `docs/styling.md` shows shadcn/ui's classes on a Switch.
- **A styled component** is a function that takes `h` and returns the bound
  element, with its classes, so callers keep chaining `.pipe` and
  `.children`. Keep the combinator at the call site, where the Model is.
  `skills/ui-effect-sdk/references/compose-component.md` writes one for any
  entry, in the registry's shape.
- **A new widget** that ui-sdk doesn't ship: build it with `@ui-sdk/core`, then
  bind it with `controlled` and `decoded` from `ui-effect-sdk`.
  `skills/ui-effect-sdk/references/create-widget.md` builds one, start to
  finish.

## Verify

- Types: `pnpm check` (strict, `exactOptionalPropertyTypes`).
- Lint: `pnpm lint` (oxlint, dprint, effect-analyzer).
- Tests: `pnpm test` (unit, Scene and server-rendering tests).
- Browser: `pnpm test:e2e` drives the examples; `pnpm site:e2e` drives the
  docs site. Both fail on any console or page error.
- Look at it: `pnpm dev` (examples) or `pnpm site:dev` (docs site).

In this repo, `src/generated/` and `docs/components/` come from
`pnpm generate`. Change `scripts/generate.ts`, never the output.
