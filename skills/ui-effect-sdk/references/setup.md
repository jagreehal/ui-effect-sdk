# Set up the project

Skip what the project already has. These are the files of an app built from
this skill and checked with typecheck, Vitest and Playwright.

## Install

ui-effect-sdk isn't on npm yet. Install it from a checkout next to the app
(change `../ui-effect-sdk` to its path), with ui-sdk and Effect:

```sh
pnpm add effect@^4.2.0 @ui-sdk/web@0.1.0-beta.24 @ui-sdk/core@0.1.0-beta.24 ui-effect-sdk@file:../ui-effect-sdk
```

`@ui-sdk/web` and `@ui-sdk/core` go together at the same exact version.
`@ui-sdk/core` holds ui-sdk's skill, which this skill points to; pnpm doesn't
link it into `node_modules` unless the app installs it.

Then the tools, at the versions ui-effect-sdk is tested with:

```sh
pnpm add -D typescript@^7.0.2 vite@^8.3.8 vitest@^5.1.1 @effect/vitest@^4.2.0 @playwright/test@^1.65.1
pnpm exec playwright install chromium
```

Run tools with `pnpm exec` (or your package manager's exec), not `npx`: npx
fails with `EBADDEVENGINES` in a project whose `devEngines` asks for pnpm.

## TypeScript

ui-effect-sdk's exports are TypeScript source, so the app's `tsconfig.json`
needs a bundler resolution, and the bindings expect `strict` and
`exactOptionalPropertyTypes`:

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "strict": true,
    "exactOptionalPropertyTypes": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "verbatimModuleSyntax": true,
    "types": ["vite/client"]
  },
  "include": ["src", "e2e", "*.ts"]
}
```

Typecheck with `pnpm exec tsc --noEmit`.

## Vite

`index.html` loads `/src/main.ts` and has a `<div id="root">` to mount into
([build-interface.md](build-interface.md) shows `main.ts`). Vite needs no
options:

```ts vite.config.ts
import { defineConfig } from "vite"

export default defineConfig({})
```

## Vitest

Story and Scene tests run in Node, next to the components:

```ts vitest.config.ts
import { defineConfig } from "vitest/config"

export default defineConfig({ test: { include: ["src/**/*.test.ts"] } })
```

## Playwright

Playwright starts Vite itself and drives the page in Chromium:

```ts playwright.config.ts
import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "e2e",
  use: { baseURL: "http://localhost:5179" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm exec vite --port 5179 --strictPort",
    url: "http://localhost:5179",
    reuseExistingServer: true
  }
})
```

The fixture every spec uses, and the test to write, are in
[testing.md](testing.md).

## Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "check": "tsc --noEmit -p .",
    "test": "vitest run",
    "test:e2e": "playwright test"
  }
}
```
