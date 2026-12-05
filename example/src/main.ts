// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/dialog"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/input"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/select"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/slider"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/switch"
import { DevTools } from "@effect/ui-devtools"
import { createAgent } from "@ui-sdk/web/agent"
import { Effect, Layer } from "effect"
import { BrowserHost } from "effect/ui/html"
import { Payment } from "./Payment.ts"

// The agent bridge: an agent's act() goes through each element's api, so it
// fires the same change events a person does, with detail.source "agent".
Object.assign(globalThis, { agent: createAgent() })

const root = document.querySelector("#root")

if (root === null) {
  throw new Error("index.html has no #root")
}

const Main = BrowserHost.mount(Payment, {}, root).pipe(
  Layer.provide(DevTools.layer({ position: "BottomRight" }))
)

Layer.launch(Main).pipe(Effect.runFork)
