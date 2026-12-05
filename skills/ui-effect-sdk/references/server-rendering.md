# Server rendering

`HtmlServer.renderToHtml` renders the bindings like any other element, and
`HtmlHydrate.hydrate` adopts them in the browser. The full page is
`node_modules/ui-effect-sdk/docs/server-rendering.md`; for Effect UI's side,
read `node_modules/effect/ai-docs/src/90_ui/09_server/LLMS.md`.

## Define the elements after hydration starts

Import the `@ui-sdk/web` entries after `HtmlHydrate.hydrate` has started,
never at the top of the browser entry:

```ts hydrate-main.ts
import { createAgent } from "@ui-sdk/web/agent"
import { Effect, Layer, Schema } from "effect"
import { HtmlHydrate } from "effect/ui/html"
import { Notifications } from "./Notifications.ts"

Object.assign(globalThis, { agent: createAgent() })

const root = document.querySelector("#root")

if (root === null) {
  throw new Error("the page has no #root")
}

// The state the server shipped beside its HTML.
const State = Schema.fromJsonString(
  Schema.Record(Schema.String, Schema.Unknown)
)

const state = Schema.decodeUnknownSync(State)(
  document.querySelector("#state")?.textContent ?? "{}"
)

Layer.launch(HtmlHydrate.hydrate(Notifications, {}, root, state)).pipe(
  Effect.runFork
)

await import("@ui-sdk/web/switch")
```

If ui-sdk upgrades the server's markup first, it adds attributes to nodes that
hydration then replaces, and the replacements are left unwired: no roles, no
ARIA.

## Test both

Run the same Playwright test on the client-rendered and the server-rendered
page ([testing.md](testing.md)), and check that hydration kept one of each
element: `document.querySelectorAll("ui-switch").length` is the number you
rendered, not twice that.
