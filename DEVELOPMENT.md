# Developing ui-effect-sdk

## Scripts

```sh
pnpm install
pnpm generate      # regenerate src/generated from @ui-sdk/web's manifest
pnpm check         # types
pnpm lint          # oxlint (auto-anti-slop), dprint (Effect's style), effect-analyzer diagnostics
pnpm test          # unit, Scene and server-rendering tests
pnpm test:e2e      # the browser suites; starts the example itself
pnpm test:contract # the contract suite: every controlled key, refused, accepted and rewritten
pnpm quality       # all of the above
pnpm build         # dist/ with .d.ts
pnpm dev           # the examples on http://localhost:5173
pnpm site:dev      # the docs site
pnpm site:registry # install the shadcn registry into a fresh app and run it
```

Run `pnpm changeset` to describe a change for the next release.

## How the bindings are made

ui-sdk's web components are its public surface: attributes, properties and
events from the schema, listed in `custom-elements.json`.
`Html.customElement` is Effect UI's documented way to use another library's
components. `pnpm generate` reads that manifest and writes one binding module
per entry.

## The shadcn registry

`site/registry/` holds styled components in shadcn/ui's look:
`new-york/ui/<entry>.ts`, an example per component in `new-york/examples/`,
and an entry per component in `items/`. `site/scripts/build-registry.ts`
writes `site/public/r/` before every site build, with the package versions
from `package.json` and `site/package.json`. `lib/` imports point at
shadcn-effect's registry items, so both registries share one `cn` and icon
set. Every item gets a page in the gallery (`/docs/gallery`),
`entries` lists the ui-sdk entries its demo needs, and `css` holds its
keyframes. A component page whose entry has an item of the same name shows it
under "Styled with shadcn/ui".

`pnpm site:registry` installs every example into a fresh app the way the
Registry guide says, then type-checks, builds and runs it. The browser tests
for the gallery are in `site/e2e/gallery-*.spec.ts`: click every control on the
component you add.

## Upgrading

- **ui-sdk:** bump `@ui-sdk/core` and `@ui-sdk/web` together (they pin each
  other), then run `pnpm generate` and the tests. `pnpm generate` writes
  `scripts/upgrade-report.md`: entries, elements and keys added or removed
  since the last run, keys whose type changed, and every key the bindings
  leave untyped with its manifest type. A decoded key not listed in
  `scripts/decoded-keys.json` with that type stops the run.
- **Effect UI:** it's part of `effect`. Bump `effect`, `@effect/vitest` and
  `@effect/ui-devtools` together, then run `pnpm install && pnpm quality`.

## Test suites

`pnpm test:e2e` drives the examples in Chromium. After every person and agent
change, including refused, clamped and rewritten ones, it checks that each
element matches the Model. It fails on any console or page error.

`pnpm test:browsers` runs the suites where browsers differ in Firefox and
WebKit: the contract suite, typing and the caret
(`example/e2e/text-editing.spec.ts`, `token-input.spec.ts`), the
combinations (`combos.spec.ts`) and the transfer list, whose keyboard, focus
and drag are this repo's (`transfer-list.spec.ts`). The other example page
suites run in Chromium only.

- **Every controlled key:** `pnpm test:contract`
  (`example/e2e/contract.spec.ts`) reads the keys from ui-sdk's manifest the
  way `pnpm generate` does: 60 keys (57 combinators and 3 text fields) on 48
  elements in 43 entries. It binds each key to a Model whose `update`
  refuses, accepts or rewrites the change, has the agent bridge ask for one,
  and checks that the element, and the agent's next snapshot where it shows
  the key, hold the Model's value. 49 keys also get a person's click or key
  press. Keys with two values, like `open`, have no rewrite. A key with no
  case in `example/e2e/contract-cases.ts` fails the suite, so an upgrade
  can't add one untested.
- **The agent's snapshot:** every key must show in it, except those listed in
  `notInSnapshot` in `example/e2e/contract-cases.ts`. Alert Dialog, Dialog
  and Popover show `open` only while closed; Menu Checkbox Item `checked` and
  Menu Radio Group `value` never show, and the agent acts on them through the
  menu's `press`.
- **Combinations:** `combos.spec.ts` binds two elements that share an event
  path, each with an `update` that refuses or rewrites: a Combobox in a
  Dialog, a Select in a Popover, a Menu in a Drawer, a Number Input in Tabs, a
  Switch in an Accordion, and a Token Input with a Trigger Menu inside. It
  checks that a refusal on one leaves the other working, that Escape closes
  only the innermost overlay, that focus returns to what opened it, that an
  inner popup sits on top, and that the agent can drive both.
- **Typing:** `text-editing.spec.ts` types mid-text into Input and Textarea
  while `update` accepts or refuses, and checks the caret stays where the
  person typed; for OTP Input it checks the slots show the Model.
- **Server rendering:** `example/src/ssr.test.ts` checks that the Payment,
  Preferences, Workspace and Schedule pages hydrate without rebuilding a node.
  The Payment suite also runs on the page `pnpm prerender` builds.

`pnpm eval` is separate: it has coding agents build things with the package and
grades them. It costs money and CI doesn't run it; see
[`evals/README.md`](evals/README.md).

## Browser notes

The suites pin these behaviours exactly, so a change in ui-sdk or a browser
shows up as a test to update. None of them use `test.fail`, which would
accept any failure.

- **Person path only:** the contract suite runs File Input `value` and
  Trigger Menu `open` from the person's side (marked `fixme` for the agent).
  An agent can't send a `File`, and ui-sdk opens the Trigger Menu once a
  trigger character is typed.
- **Image Cropper in WebKit:** changing `crop` can raise "ResizeObserver loop
  completed with undelivered notifications". The six contract cases allow
  that one page error through `errorCollector.expect` in
  `example/e2e/fixtures.ts`; any other error fails them.
- **Select in a Popover in WebKit:** WebKit focuses the popover's content on
  click, and the Select takes focus a moment later. `combos.spec.ts` sends an
  Escape inside that moment and checks where focus lands in each browser.
- **Scrub area:** `workspace.spec.ts` runs the Number Input's scrub without
  pointer lock, so Linux and macOS drag the same way.
- **Tree:** the example tree has both selection and checkboxes, to test both
  keys, so ui-sdk logs a console hint about `mode`.
