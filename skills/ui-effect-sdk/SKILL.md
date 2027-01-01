---
name: ui-effect-sdk
description: Builds interfaces with ui-sdk's components in Effect UI through ui-effect-sdk, where the Effect Model owns every value, checked and open state. Covers binding and composing the elements, building a widget ui-sdk doesn't ship from @ui-sdk/core and binding it with controlled and decoded, making the interface usable by agents through createAgent, styling with state attributes or shadcn/ui's classes, composing a styled component in the app's own look (a styled Rating, Select or Date Picker) as a file the app owns, server rendering, and testing with Scene tests and Playwright. Use whenever a project has ui-effect-sdk installed, or the user wants ui-sdk components in an Effect UI app.
---

# Build with ui-effect-sdk

ui-effect-sdk binds each `@ui-sdk/web` element to Effect UI. ui-sdk owns
behaviour: keyboard, focus, ARIA, popups and its agent bridge. Your Model owns
state: `update` decides every change, whether a person or an agent asked, and
the element shows the Model's answer. Your code adds state, markup and styles.

## Read first

The docs for the installed version ship in the packages, as Markdown:

- `node_modules/ui-effect-sdk/docs/`: `getting-started.md`,
  `controlling-state.md`, `agents.md`, `styling.md`, `server-rendering.md`,
  and `components/<entry>.md` for each entry you use (its bindings, the keys
  the Model controls, its composition and its styling hooks).
- ui-sdk's behaviour: `node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md` and
  `node_modules/@ui-sdk/web/docs/llms.txt`. Read only the pages your task needs.
- Effect UI: the topic list at the end of `node_modules/effect/AGENTS.md`,
  then the guide for your task, like
  `node_modules/effect/ai-docs/src/90_ui/10_testing/LLMS.md`.

Don't read `dist/` or any compiled JavaScript. The docs, the `.d.ts` types and
the TypeScript source in `node_modules/ui-effect-sdk/src/` are the API.

If the package is missing, set the project up first:
[references/setup.md](references/setup.md). Install it with:

```sh
pnpm add effect@^4.2.1 @ui-sdk/web@0.1.0-beta.26 @ui-sdk/core@0.1.0-beta.26 ui-effect-sdk
```

## Pick your path

0. **Set up the project** (install, TypeScript, Vite, Vitest, Playwright), if
   it isn't already: [references/setup.md](references/setup.md).
1. **Build an interface from the bindings**: [references/build-interface.md](references/build-interface.md).
2. **Add or compose a styled component**: take it from the
   [gallery](https://jagreehal.github.io/ui-effect-sdk/docs/gallery) if it's
   there, or write any entry in the app's look: [references/compose-component.md](references/compose-component.md).
3. **Build a widget ui-sdk doesn't ship**: [references/create-widget.md](references/create-widget.md).

Then, on every path:

4. **Make it agent-ready**: [references/agents.md](references/agents.md).
5. **Test it**: [references/testing.md](references/testing.md).

## Rules for every path

- **Register each entry once**, at the app's entry point:
  `import "@ui-sdk/web/select"`. With server rendering, import it after
  `HtmlHydrate.hydrate` starts: [references/server-rendering.md](references/server-rendering.md).
- **The Model owns every controlled key.** Bind each with its combinator:
  `Switch.checked(model.email, (on) => Message.ToggledEmail({ on }))`.
  `update` decides; return `$.model` to refuse.
- **Name every state.** Booleans that can't be true together are one `status`
  field, and data that belongs to one state lives inside it. For each status,
  decide what `update` does with every message, then check the rules with
  `Story.explore`: [references/build-interface.md](references/build-interface.md#name-every-state).
- **Messages name what happened**, in the past tense: `ChoseRole`,
  `ToggledEmail`. Carry `source` when `update` treats agents differently.
- **Untyped keys take a Schema**: Select, Combobox, Calendar, Date Picker,
  Listbox and Token Input values. `.as(schema, value, onChange)` narrows a
  typed key, like a one-thumb Slider's `number | number[]`.
- **Text fields take their native control**:
  `Input.text(h, { input: h.input, value, onChange })`, and the same for
  `PasswordInput` and `Textarea`.
- **Compose the parts in ui-sdk's order**, as the entry's page shows, like
  `ui-select > ui-select-trigger > button`. A `template` in that tree doesn't
  work from Effect UI: its children never reach the template's `content`.
  Render the copies yourself, as the entry's page says (Rating, Pagination),
  or use the part's default (Calendar).
- **Name every control**, with its label part or `aria-label`. Screen
  readers and agents find controls by name.
- **Style with the state attributes** (`data-checked`, `data-open`, ...), never
  inline styles for state: [references/styling.md](references/styling.md).
- **Show every rule `update` applies.** Write each refusal and coupled change to
  a status line.
- **Use ui-sdk's entry for each role it ships**, like `switch`, `listbox`,
  `dialog`, `menu` and `tablist`, in place of a `div` with that `role`.

## When you're done

1. **Typecheck**: `pnpm exec tsc --noEmit` (or your package manager's exec),
   or the project's own script. `npx` fails in a project whose `devEngines`
   asks for pnpm.
2. **Run the tests** from [references/testing.md](references/testing.md): Scene
   tests for `update`, and a Playwright test that checks the elements, the
   Model and the agent agree after every change.
3. **Report** each command you ran with its exit code, anything you couldn't
   check, and anything the docs or types got wrong.

When a bug isn't in the app, work around it, then offer to report it:
[references/report-a-bug.md](references/report-a-bug.md). Never file an issue
without the user's yes to the exact text.
