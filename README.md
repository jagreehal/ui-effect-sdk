# ui-effect-sdk

The glue between [Effect UI](https://ui.effect.website) and
[ui-sdk](https://ui-sdk.dev) ([GitHub](https://github.com/vercel-labs/ui)).
It binds each ui-sdk element to Effect UI, with your Model as the only source
of truth, and gives your coding agent everything it needs to build the rest:
styled components, a design system, new widgets. [AGENTS.md](AGENTS.md) tells
it how.

An independent project. Not affiliated with Effect or Vercel.

- **ui-sdk owns behaviour:** keyboard, focus, ARIA, popups and its agent bridge.
- **The Model owns state:** every `value`, `checked` and `open` an app
  controls.
- **They never drift.** If `update` refuses or rewrites a change, the element
  shows the Model's value, whether a person or an agent asked.

Experimental. Effect UI ships inside `effect` (4.2+) as `effect/ui`,
`effect/ui/html` and `effect/ui/kit`.

## Install

ui-effect-sdk isn't on npm yet. Install it from a checkout next to your app
(change `../ui-effect-sdk` to its path):

```sh
pnpm add effect@^4.2.0 @ui-sdk/web@0.1.0-beta.24 @ui-sdk/core@0.1.0-beta.24 ui-effect-sdk@file:../ui-effect-sdk
```

## Use

```ts
import "@ui-sdk/web/switch" // registers the elements
import { Switch, SwitchThumb } from "ui-effect-sdk/switch"

Switch(h)
  .attr("aria-label", "Notifications")
  .pipe(
    Switch.checked(
      model.notify,
      (on, { source }) => Msg.Toggled({ on, source })
    )
  )
  .children(SwitchThumb(h))
```

## Docs

- [Getting started](docs/getting-started.md)
- [Controlling state](docs/controlling-state.md)
- [Agents](docs/agents.md)
- [Styling](docs/styling.md)
- [Server rendering](docs/server-rendering.md)
- [Components](docs/components/README.md): all 56, generated from ui-sdk's manifest

## Skills

`skills/ui-effect-sdk/` is an agent skill for building apps with
ui-effect-sdk: binding the elements, a widget ui-sdk doesn't ship, agents,
styling, server rendering and tests. It ships in the package. Until the
package is on npm, point your agent at
`node_modules/ui-effect-sdk/skills/ui-effect-sdk/SKILL.md`, or copy that
folder into your project's `.claude/skills/` or `.agents/skills/`.

Skills for working on this repo are in [`.agents/skills/`](.agents/skills/README.md).

## Known limitations

- **Token Input trigger menu.** In a Token Input whose `value` the Model
  controls, typing `@` doesn't open a Trigger Menu inside it. The value and
  the caret stay right. Effect UI cancels each change and writes the Model
  back, and ui-sdk reports that write to the menu as a program's edit, which
  never opens it. A Token Input that keeps its own value opens the menu.
  `example/e2e/token-input.spec.ts` expects the failure, so it tells us when
  ui-sdk fixes it.
- **Tree with selection and checkboxes.** ui-sdk warns when a tree has both.
  The example uses both on purpose, to test both keys.
- **Image Cropper in WebKit.** Changing `crop` raises "ResizeObserver loop
  completed with undelivered notifications" as a page error. The crop and the
  Model stay right. The contract suite expects the failure in WebKit.
- **Select in a Popover, WebKit.** WebKit doesn't focus a button on click, so
  for a moment after a click opens the Select, focus is on the popover's
  content. An Escape in that moment leaves focus there instead of on the
  Select's trigger. Once the Select has focus, Escape closes only its list and
  focus goes back to the trigger. `example/e2e/combos.spec.ts` checks both:
  it sends an Escape inside that moment on purpose and asserts the WebKit
  outcome exactly, so the test fails once ui-sdk fixes it.

- **WebKit checks measured on macOS.** The Image Cropper's known error and the
  Select-in-Popover focus outcome are asserted exactly on macOS. On other
  systems, such as CI's Linux, the error is allowed but not required, and the
  focus test records where focus landed. Tighten both once a CI run shows
  what Linux WebKit does.

## Verified

`pnpm test:e2e` drives the examples in Chromium. After every person and agent
change, including refused, clamped and rewritten ones, it checks that each
element matches the Model. It fails on any console or page error.

`pnpm test:browsers` runs the suites where browsers differ in Firefox and
WebKit: the contract suite, typing and the caret
(`example/e2e/text-editing.spec.ts`, `token-input.spec.ts`) and the
combinations (`combos.spec.ts`). The four example page suites run in
Chromium only. It takes about twice as long as `pnpm test:e2e`, so
`test:e2e` leaves it out.

There are no `test.fail` cases: a test that would accept any failure could
hide an unrelated regression. ui-sdk's browser-specific behaviour is asserted
exactly instead:

- **Token Input trigger menu:** `token-input.spec.ts` checks the menu of a
  Model-controlled Token Input stays closed while the uncontrolled one opens.
- **Image Cropper in WebKit:** the six contract cases allow only the page error
  "ResizeObserver loop completed with undelivered notifications", through
  `errorCollector.expect` in `example/e2e/fixtures.ts`. Any other error still
  fails them.
- **Select in a Popover in WebKit:** `combos.spec.ts` sends an Escape in the
  window before the Select takes focus and checks that focus is left on the
  popover. Chromium and Firefox must give focus to the trigger.

- **Combinations:** `combos.spec.ts` binds two elements that share an event
  path, each with an `update` that refuses or rewrites: a Combobox in a
  Dialog, a Select in a Popover, a Menu in a Drawer, a Number Input in Tabs, a
  Switch in an Accordion, and a Token Input with a Trigger Menu inside. It
  checks that a refusal on one leaves the other working and in sync with the
  Model, that Escape closes only the innermost overlay, that focus goes back
  to what opened it, that an inner popup is on top, and that the agent can
  drive both.
- **Typing:** `text-editing.spec.ts` types mid-text into Input and Textarea
  while `update` accepts or refuses, and checks the caret stays where the
  person typed; for OTP Input it checks the slots show the Model.

- **Every controlled key:** `pnpm test:contract`
  (`example/e2e/contract.spec.ts`, also part of `pnpm test:e2e`) reads the
  keys from ui-sdk's manifest the way `pnpm generate` does: 59 keys (56
  combinators and 3 text fields) on 47 elements in 42 entries. It binds each
  key to a Model whose `update` refuses, accepts or rewrites the change, has
  the agent bridge ask for one, and checks that the element, and the agent's
  next snapshot where it shows the key, hold the Model's value. 48 keys also
  get a person's click or key press. Keys with two values, like `open`, have
  no rewrite. A key with no case in `example/e2e/contract-cases.ts` fails the
  suite, so an upgrade can't add one untested.
- **Person path only** (marked `fixme` in the suite):
  - File Input `value`: an agent can't send a `File`; only the person path
    runs.
  - Trigger Menu `open`: ui-sdk fires no `openchange` for an agent's
    `setOpen(true)` until a trigger character is typed; only the person path
    runs.
- **The agent's snapshot:** every key must show in it, except those listed in
  `notInSnapshot` in `example/e2e/contract-cases.ts`. Alert Dialog, Dialog
  and Popover show `open` only while closed; Menu Checkbox Item `checked` and
  Menu Radio Group `value` never show, and the agent acts on them through the
  menu's `press`. A key that disappears from the snapshot, or one of these
  that starts showing, fails the suite.
- **Server rendering:** `example/src/ssr.test.ts` checks every example page
  hydrates without rebuilding a node. The Payment suite also runs on the page
  `pnpm prerender` builds.
- **Upgrades:** `pnpm generate` writes `scripts/upgrade-report.md`: entries,
  elements and keys added or removed since the last run, keys whose type
  changed, and every key the bindings leave untyped with its manifest type. A
  decoded key not listed in `scripts/decoded-keys.json` with that type stops
  the run.

## Why it's built this way

- ui-sdk's framework adapters are built on `@ui-sdk/core/renderer`, which is
  private and "may change with any release". Its web components are public:
  attributes, properties and events from the schema, listed in
  `custom-elements.json`.
- `Html.customElement` is Effect UI's documented way to use another
  library's components.

So every binding is generated from that public manifest. To upgrade ui-sdk,
bump `@ui-sdk/core` and `@ui-sdk/web` together (they pin each other), then
run `pnpm generate` and the tests.

## Updating Effect UI

Effect UI is part of `effect`. Bump `effect`, `@effect/vitest` and
`@effect/ui-devtools` together, then run `pnpm install && pnpm quality`.

## Develop

```sh
pnpm install
pnpm generate     # regenerate src/generated from @ui-sdk/web's manifest
pnpm check        # types
pnpm lint         # oxlint (auto-anti-slop), dprint (Effect's style), effect-analyzer diagnostics
pnpm test         # unit, Scene and server-rendering tests
pnpm test:e2e     # the browser suites; starts the example itself
pnpm test:contract # just the contract suite: every controlled key, refused, accepted and rewritten
pnpm quality      # all of the above
pnpm build        # dist/ with .d.ts
pnpm dev          # the example on http://localhost:5173
```
