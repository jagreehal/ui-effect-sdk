<p align="center">
  <img src="site/public/favicon.svg" alt="" height="72" />
</p>

<h1 align="center">ui-effect-sdk</h1>

<p align="center">
  <strong>Build your own Effect UI components, with your coding agent.</strong>
</p>

<p align="center">
  The glue between <a href="https://ui.effect.website">Effect UI</a> and
  <a href="https://ui-sdk.dev">ui-sdk</a>: typed bindings, and recipes your agent follows to<br />
  build styled components and new widgets, with your Effect Model in charge.
</p>

<p align="center">
  <a href="https://jagreehal.github.io/ui-effect-sdk/"><strong>Docs and live demos</strong></a> ·
  <a href="https://jagreehal.github.io/ui-effect-sdk/docs/components">Components</a> ·
  <a href="https://jagreehal.github.io/ui-effect-sdk/docs/getting-started">Getting started</a> ·
  <a href="https://jagreehal.github.io/ui-effect-sdk/llms-full.txt">llms-full.txt</a>
</p>

<picture>
  <source
    media="(prefers-color-scheme: dark)"
    srcset=".github/assets/home-dark.png"
  />
  <img alt="The ui-effect-sdk docs site" src=".github/assets/home.png" />
</picture>

## Why use it

**You build with agents.** Your agent gets typed bindings for ui-sdk's 57
entries and a skill with three recipes: build an interface, compose a styled
component in your app's look, and make a widget ui-sdk doesn't ship. ui-sdk
handles keyboard, focus, ARIA and popups, so your agent writes state, markup
and styles.

A fresh agent built the
[transfer list](example/src/transfer-list) from the packed package and its
skill. It has selection, drag and typeahead, and its tests run in Chromium,
Firefox and WebKit. Try it on the
[live site](https://jagreehal.github.io/ui-effect-sdk/#showcase).

**You write Effect UI.** You get Select, Combobox, Date Picker, Menu, Dialog,
Slider, Tree, Token Input and the rest of ui-sdk, as typed bindings.

**You use ui-sdk.** You get Effect's architecture around it: Schema-typed
values, a pure `update` that decides every change, Commands for side effects,
and Scene tests for the view.

**Agents use your app.** ui-sdk's agent bridge lets an AI agent read and
drive the page. Its requests reach the same `update` as a person's click, tagged
`source: "agent"`, so you decide what an agent may change.

## How it works

Each element shows what your Model holds. A click, a key press or an agent
asks for a change, and your `update` decides: accept it, rewrite it, or return
the Model unchanged to refuse it. The element follows the Model either way.

```ts
import "@ui-sdk/web/switch" // registers the elements
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Switch, SwitchThumb } from "ui-effect-sdk/switch"

const Msg = UiSchema.TaggedEnum({ Toggled: { on: Schema.Boolean } })

export const Settings = Html.component({
  name: "Settings",
  model: Schema.Struct({ notify: Schema.Boolean }),
  message: Msg
}).make({
  init: () => ({ notify: false }),
  update: { Toggled: ($, { on }) => $.evolve({ notify: on }) },
  view: (h, model) =>
    Switch(h)
      .attr("aria-label", "Notifications")
      .pipe(Switch.checked(model.notify, (on) => Msg.Toggled({ on })))
      .children(SwitchThumb(h))
})
```

Every card on the home page puts a rule in `update`: email off turns mentions
off, holidays can't be booked, seats stop at 25, the last owner stays an owner.
Try them on the [live site](https://jagreehal.github.io/ui-effect-sdk/#showcase).

![Showcase cards built with the bindings](.github/assets/showcase.png)

## What you get

- **57 entries, generated.** The bindings come from `@ui-sdk/web`'s
  `custom-elements.json`, so a ui-sdk release is a version bump and
  `pnpm generate`.
- **Typed values.** Untyped keys, like a Select's value, take a Schema and
  decode at the edge.
- **Styling your way.** Style the `data-*` state attributes (`data-open`,
  `data-checked`, `data-highlighted`) with CSS or Tailwind. shadcn/ui's classes
  fit as they are; [Styling](https://jagreehal.github.io/ui-effect-sdk/docs/styling) shows a Switch.
- **A shadcn registry.** A [gallery](https://jagreehal.github.io/ui-effect-sdk/docs/gallery)
  of 174 components in shadcn/ui's look, from buttons to a kanban board. The
  shadcn CLI adds each one as a file you own, beside
  [shadcn-effect](https://www.shadcn-effect.com)'s components. See
  [Registry](https://jagreehal.github.io/ui-effect-sdk/docs/registry).
- **Server rendering.** Pages render on the server and hydrate in place.
- **Agent-ready docs.** [`AGENTS.md`](AGENTS.md), an agent skill in
  `skills/ui-effect-sdk/`, and every doc in one file at
  [llms-full.txt](https://jagreehal.github.io/ui-effect-sdk/llms-full.txt).
- **Tested in the browser.** The suites refuse, accept and rewrite every key
  the Model controls, from a person and from an agent, in Chromium, Firefox
  and WebKit.

Each component page has a live demo, its bindings, the keys the Model
controls and its styling hooks.

![The Select page in dark mode](.github/assets/component-page.png)

## Install

Install it from npm with ui-sdk and Effect. It's at 0.x and tracks ui-sdk's beta.

```sh
pnpm add effect@^4.2.1 @ui-sdk/web@0.1.0-beta.26 @ui-sdk/core@0.1.0-beta.26 ui-effect-sdk
```

Effect UI ships inside `effect` 4.2+ as `effect/ui`, `effect/ui/html` and
`effect/ui/kit`. [Getting started](https://jagreehal.github.io/ui-effect-sdk/docs/getting-started) covers
registering the elements and mounting your first component.

## Docs

- [Getting started](https://jagreehal.github.io/ui-effect-sdk/docs/getting-started)
- [Controlling state](https://jagreehal.github.io/ui-effect-sdk/docs/controlling-state)
- [Agents](https://jagreehal.github.io/ui-effect-sdk/docs/agents)
- [Styling](https://jagreehal.github.io/ui-effect-sdk/docs/styling)
- [Registry](https://jagreehal.github.io/ui-effect-sdk/docs/registry)
- [Server rendering](https://jagreehal.github.io/ui-effect-sdk/docs/server-rendering)
- [Components](https://jagreehal.github.io/ui-effect-sdk/docs/components)

The same pages live in [`docs/`](docs/) for reading on GitHub.

## Build with your coding agent

The package ships an agent skill, and so does `@ui-sdk/core`. pnpm 12 asks
before it turns on a dependency's skills; approve both and pnpm links them
into your project's `.claude/skills/`:

```sh
pnpm approve ui-effect-sdk @ui-sdk/core
```

With another package manager, point your agent at [`AGENTS.md`](AGENTS.md)
and `node_modules/ui-effect-sdk/skills/ui-effect-sdk/SKILL.md`, or copy that
folder into `.claude/skills/` or `.agents/skills/`. The skill covers binding
elements, building a widget ui-sdk doesn't ship, agents, styling, server
rendering and tests. The site's "Copy prompt for your agent" button gives you
a starting prompt.

## Contributing

[DEVELOPMENT.md](DEVELOPMENT.md) covers the scripts, the test suites, code
generation and upgrades. Skills for working on this repo are in
[`.agents/skills/`](.agents/skills/README.md).

## License

[Apache-2.0](LICENSE).

An independent project, not affiliated with Effect or Vercel.
