// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/token-input"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/trigger-menu"
import { DevTools } from "@effect/ui-devtools"
import { createAgent } from "@ui-sdk/web/agent"
import { Effect, Layer } from "effect"
import { BrowserHost } from "effect/ui/html"
import { Mentions } from "./token-input.ts"

// The agent bridge, for example/e2e/combos.spec.ts.
Object.assign(globalThis, { agent: createAgent() })

const root = document.querySelector("#root")

if (root === null) {
  throw new Error("token-input.html has no #root")
}

const Main = BrowserHost.mount(Mentions, {}, root).pipe(
  Layer.provide(DevTools.layer({ position: "BottomRight" }))
)

Layer.launch(Main).pipe(Effect.runFork)
