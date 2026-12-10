# Set up the project

Skip what the project already has. These are the files of an app built from
this skill and checked with typecheck, Vitest and Playwright.

## Install

Install it from npm with ui-sdk and Effect:

```sh
pnpm add effect@^4.2.1 @ui-sdk/web@0.1.0-beta.24 @ui-sdk/core@0.1.0-beta.24 ui-effect-sdk
```

`@ui-sdk/web` and `@ui-sdk/core` go together at the same exact version.
`@ui-sdk/core` holds ui-sdk's skill, which this skill points to; pnpm doesn't
link it into `node_modules` unless the app installs it. With pnpm 12,
`pnpm approve ui-effect-sdk @ui-sdk/core` links both skills into
`.claude/skills/`.

Then the tools, at the versions ui-effect-sdk is tested with:

```sh
pnpm add -D typescript@^7.0.2 vite@^8.4.2 vitest@^5.1.2 @effect/vitest@^4.2.1 @playwright/test@^1.65.2
pnpm exec playwright install chromium firefox webkit
```

Run tools with `pnpm exec` (or your package manager's exec), not `npx`: npx
fails with `EBADDEVENGINES` in a project whose `devEngines` asks for pnpm.

## TypeScript

ui-effect-sdk's subpath exports need a bundler resolution in the app's
`tsconfig.json`, and the bindings expect `strict` and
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

To inspect each message, Command and Model change in the page, add Effect UI's
DevTools:

```sh
pnpm add -D @effect/ui-devtools@^4.2.1 @effect/platform-node@^4.2.1
```

Then import `DevToolsVite` from `@effect/ui-devtools/node` and set
`plugins: [DevToolsVite.plugin()]` in `vite.config.ts`.

## Vitest

Story and Scene tests run in Node, next to the components:

```ts vitest.config.ts
import { defineConfig } from "vitest/config"

export default defineConfig({ test: { include: ["src/**/*.test.ts"] } })
```

## Playwright

Playwright starts Vite itself and drives the page in all three browsers:

```ts playwright.config.ts
import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "e2e",
  use: { baseURL: "http://localhost:5179" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } }
  ],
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
