---
name: ui-effect-sdk-upgrade
description: Upgrades ui-effect-sdk to a new ui-sdk release (@ui-sdk/core and @ui-sdk/web together) or a new Effect release (effect, @effect/vitest and @effect/ui-devtools together), then regenerates the bindings, covers new keys in the contract suite and updates the docs, README and site. Use when asked to bump ui-sdk or Effect, or when a new release of either is out.
metadata:
  internal: true
---

# Upgrade ui-sdk or Effect

One run upgrades one side. Bump the packages of that side together, at the
same version: they're released as a set.

## 1. Bump and regenerate

1. Read the release notes for the versions you skip.
2. Bump in `package.json` and `site/package.json`:
   - ui-sdk: `@ui-sdk/core` and `@ui-sdk/web` (exact versions, in
     `devDependencies` and `peerDependencies`).
   - Effect: `effect`, `@effect/vitest` and `@effect/ui-devtools`, and the
     `effect` peer range.
3. `pnpm install`.
4. `pnpm generate`. It rewrites `src/generated/`, `docs/components/`,
   `scripts/manifest-snapshot.json` and `scripts/upgrade-report.md`. Never
   edit those by hand; change `scripts/generate.ts` or `scripts/manifest.ts`.
5. Read the report (step 2), then run `pnpm generate` again before you
   commit. The second run compares against the new snapshot, and CI fails
   unless the committed files match it.

## 2. Read the upgrade report

`scripts/upgrade-report.md` lists what changed in ui-sdk's manifest since the
last run: entries, elements, keys, events and types added or removed.

- **Decoded keys.** A key whose manifest type the generator has no Schema for
  stops `pnpm generate` until you acknowledge it. Read the type in
  `node_modules/@ui-sdk/web/custom-elements.json`, then either add a Schema for
  it to `valueSchema` in `scripts/manifest.ts`, or add
  `"<tag>.<key>": "<type>"` to `scripts/decoded-keys.json`. A changed type
  needs acknowledging again.
- **Exceptions.** A new key ui-sdk should keep (mid-interaction state like a
  query) goes in `leftToUiSdk` in `scripts/manifest.ts`, with why.
- **Removed things** break callers: search `example/`, `site/src/` and
  `docs/` for them.

## 3. Cover new keys

- **Contract cases.** Every controlled key needs a case in
  `example/e2e/contract-cases.ts`, or the contract suite fails. Give it the
  element's composition, an `initial` value, the agent's `request`, the
  `rewrite` `update` writes instead, and a `person` step.
- **`notInSnapshot`.** If the agent's snapshot leaves the key out, the suite
  says so: add it to `notInSnapshot` in the same file, with `shownAt` if it
  shows at one value. Remove entries the suite says now show up.
- **Known errors.** A new upstream console or page error that the test can't
  avoid goes through `errorCollector.expect({ pattern, reason })` from
  `example/e2e/fixtures.ts`, scoped to the tests that hit it. Never
  `test.fail`. A known error that stopped happening fails its test: remove
  the `expect` and its README entry.

## 4. Run everything

```sh
pnpm quality          # check, lint, test, test:e2e
pnpm test:browsers    # Firefox and WebKit
pnpm build
pnpm site:check && pnpm site:build && pnpm site:e2e
```

A bug in ui-sdk or Effect UI: assert today's behaviour exactly, add it to
"Browser notes" in `DEVELOPMENT.md`, and offer the user an upstream issue
(`skills/ui-effect-sdk/references/report-a-bug.md`). Never file one without
their yes.

## 5. Update the words

- **Counts**: "56 entries" in `README.md`, the key count in
  `DEVELOPMENT.md`, and both in `docs/README.md` and
  `site/src/pages/HomePage.ts`.
- **Versions**: the install line, in every file `test/install.test.ts` lists,
  and the test itself.
- **DEVELOPMENT.md "Browser notes" and "Test suites"**: add new upstream
  behaviour, remove what ui-sdk has changed.
- **Docs**: `docs/*.md` pages that describe changed behaviour. The component
  pages regenerate.
- **Site demos**: each new entry gets `site/src/demos/<entry>-demo.ts`; follow
  the `ui-effect-sdk-demo` skill.

## Report

The versions before and after, what the upgrade report listed, each key you
acknowledged or added a case for, each known error added or removed, and every
command above with its exit code.
