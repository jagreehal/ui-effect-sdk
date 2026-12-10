---
title: Introduction
description: "Build your own Effect UI components with your coding agent: typed bindings for ui-sdk, with your Effect Model in charge."
---

# ui-effect-sdk docs

ui-effect-sdk is the glue between [Effect UI](https://ui.effect.website) and
[ui-sdk](https://ui-sdk.dev). It binds each of ui-sdk's 56 entries to Effect
UI, and your Model holds the state: `update` decides each `value`,
`checked` and `open`, whether a person or an agent asked. Your coding agent
gets everything it needs to build the rest on top: styled components, a design
system, and [new widgets](controlling-state.md#your-own-elements) ui-sdk
doesn't ship.

An independent project. Not affiliated with Effect or Vercel.

- [Getting started](getting-started.md): install, register the elements,
  bind your first component and run the examples.
- [Controlling state](controlling-state.md): combinators, typed and decoded
  values, text fields, and how `update` stays in charge.
- [Agents](agents.md): ui-sdk's agent bridge, and refusing or rewriting what an
  agent asks for.
- [Styling](styling.md): styling hooks, ui-sdk's example CSS and shadcn/ui's
  Tailwind classes.
- [Registry](registry.md): Tree, Token Input and Color Picker in shadcn/ui's
  look, added with the shadcn CLI beside shadcn-effect's components.
- [Server rendering](server-rendering.md): render on the server, hydrate in the
  browser.
- [Components](components/README.md): all 56 entries, generated from ui-sdk's
  manifest.

For your coding agent, the package ships a skill at
`node_modules/ui-effect-sdk/skills/ui-effect-sdk/SKILL.md`. It routes to these
pages and adds the rules and tests an app needs. With pnpm 12,
`pnpm approve ui-effect-sdk @ui-sdk/core` links it and ui-sdk's skill into
`.claude/skills/`.

## See it running

In the ui-effect-sdk repository, `pnpm dev` serves the examples on
http://localhost:5173:

| Page                  | Shows                                                                                          | Source                       |
| --------------------- | ---------------------------------------------------------------------------------------------- | ---------------------------- |
| `/`                   | Payment: Select, Switch, Slider, Input and Dialog, with refused, clamped and rewritten changes | `example/src/Payment.ts`     |
| `/preferences.html`   | Accordion, Checkbox, Toggle, Tabs, Radio Group, Popover, Combobox, Number Input, Textarea      | `example/src/Preferences.ts` |
| `/schedule.html`      | Calendar, Date Picker, Drawer, Carousel, Command, Token Input                                  | `example/src/Schedule.ts`    |
| `/workspace.html`     | Menu, Tree, Number Input                                                                       | `example/src/Workspace.ts`   |
| `/shop.html`          | Drawer, with a shop's products and cart loaded by queries and added to by a Command            | `example/src/Shop.ts`        |
| `/transfer-list.html` | A transfer list, a widget ui-sdk doesn't ship, built with `@ui-sdk/core` and `controlled`      | `example/src/ProjectTeam.ts` |
| `/ssr.html`           | Payment, server-rendered and hydrated (run `pnpm prerender` first)                             | `example/src/ssr-main.ts`    |

Each page puts ui-sdk's agent bridge on `globalThis.agent` and shows Effect UI's
DevTools, so you can drive it from the console and watch each message.
