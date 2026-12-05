// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/accordion"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/checkbox"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/combobox"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/number-input"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/popover"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/radio"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/tabs"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/textarea"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/toggle"
import { DevTools } from "@effect/ui-devtools"
import { createAgent } from "@ui-sdk/web/agent"
import { Effect, Layer } from "effect"
import { BrowserHost } from "effect/ui/html"
import { Preferences } from "./Preferences.ts"

// The agent bridge: an agent's act() goes through each element's api, so it
// fires the same change events a person does, with detail.source "agent".
Object.assign(globalThis, { agent: createAgent() })

const root = document.querySelector("#root")

if (root === null) {
  throw new Error("index.html has no #root")
}

const Main = BrowserHost.mount(Preferences, {}, root).pipe(
  Layer.provide(DevTools.layer({ position: "BottomRight" }))
)

Layer.launch(Main).pipe(Effect.runFork)
