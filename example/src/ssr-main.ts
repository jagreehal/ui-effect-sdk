import { DevTools } from "@effect/ui-devtools"
import { createAgent } from "@ui-sdk/web/agent"
import { Effect, Layer, Schema } from "effect"
import { HtmlHydrate } from "effect/ui/html"
import { Payment } from "./Payment.ts"

// The agent bridge: an agent's act() goes through each element's api, so it
// fires the same change events a person does, with detail.source "agent".
Object.assign(globalThis, { agent: createAgent() })

const root = document.querySelector("#root")

if (root === null) {
  throw new Error("index.html has no #root")
}

// The state the server shipped beside its HTML.
const State = Schema.fromJsonString(
  Schema.Record(Schema.String, Schema.Unknown)
)

const state = Schema.decodeUnknownSync(State)(
  document.querySelector("#state")?.textContent ?? "{}"
)

const Main = HtmlHydrate.hydrate(Payment, {}, root, state).pipe(
  Layer.provide(DevTools.layer({ position: "BottomRight" }))
)

Layer.launch(Main).pipe(Effect.runFork)

// Define ui-sdk's elements once hydration has adopted the server's nodes, so
// ui-sdk upgrades the nodes Effect UI kept rather than ones it replaced.
await Promise.all([
  import("@ui-sdk/web/dialog"),
  import("@ui-sdk/web/input"),
  import("@ui-sdk/web/select"),
  import("@ui-sdk/web/slider"),
  import("@ui-sdk/web/switch")
])
