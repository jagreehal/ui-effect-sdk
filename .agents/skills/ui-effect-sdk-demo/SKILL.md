---
name: ui-effect-sdk-demo
description: Adds or changes a docs-site demo (site/src/demos/<entry>-demo.ts) or a home page showcase card (site/src/demos/showcase-*.ts), with the e2e test that clicks every control and the visual check in light, dark and mobile. Use when a component page needs a demo, a demo or card changes, or a new ui-sdk entry arrives.
metadata:
  internal: true
---

# Write a site demo

A demo shows one entry bound to a Model. A showcase card on the home page
shows a few entries working together, with rules in `update`. Both are
Effect UI components in `site/src/demos/`, picked up by the glob in
`site/src/demos/registry.ts`.

## 1. Start from the twin

| You're writing          | Start from                                                            |
| ----------------------- | --------------------------------------------------------------------- |
| A component page's demo | `site/src/demos/switch-demo.ts` (one key), `select-demo.ts` (decoded) |
| A home showcase card    | `site/src/demos/showcase-settings.ts`                                 |

Each file exports `Demo`, a component with no props, and `entries`, the
`@ui-sdk/web` entries it uses. The site imports those after hydration starts,
so don't import `@ui-sdk/web/*` in the demo. A new card also goes in the list
in `site/src/pages/HomePage.ts`.

## 2. Write it

Follow `skills/ui-effect-sdk/SKILL.md`'s rules: the Model owns every
controlled key, messages in the past tense, a name on every control,
composition in ui-sdk's order, styling through `data-*` hooks and the site's
classes.

**Every rule in `update` shows on screen.** A refusal, a clamp, a rewrite or a
change `update` makes to another control writes a line to the demo's status
text, like `showcase-settings.ts`'s "Refused: mentions need email on."

Keep copy plain and specific: say what happened, with the values. Match the
noun to its count, like "1 owner" and "2 owners", and test both.

`site/src/motion.css` opens and closes popups, dialogs and panels in demos and
cards, so a demo needs no transitions of its own for them.

## 3. Test it

Add a test to `site/e2e/demos.spec.ts` (component page) or
`site/e2e/home.spec.ts` (card), with `test` from `site/e2e/fixtures.ts`,
which fails on any console or page error.

- **Click every control.** After each click, assert the state of every control
  in the demo (`aria-checked`, the element's `value` property, which item is
  selected) and the status text. The notifications test in `home.spec.ts`
  shows the shape: one `expectState` helper, called after each step.
- Include each refused and rewritten change, and a keyboard path.
- If the demo has an agent path, act through `globalThis.agent` and assert the
  same.

## 4. Look at it

`pnpm site:dev`, then with agent-browser, check the page at 1440px wide in
light and in dark (the theme toggle in the header), and at 390px wide. Look
for text that overflows or wraps badly, contrast in dark, controls that
overlap, and a status line that jumps the layout when it changes.

## 5. Check

```sh
pnpm site:check
pnpm site:e2e
pnpm lint
```

Report each with its exit code, and what you saw at each width and theme.
