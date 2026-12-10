import { DevTools } from "@effect/ui-devtools"
import { createAgent } from "@ui-sdk/web/agent"
import { Effect, Layer } from "effect"
import { BrowserHost } from "effect/ui/html"
import { ProjectTeam } from "./ProjectTeam.ts"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "./transfer-list/elements.ts"

Object.assign(globalThis, { agent: createAgent() })

const root = document.querySelector("#root")

if (root === null) {
  throw new Error("transfer-list.html has no #root")
}

const Main = BrowserHost.mount(ProjectTeam, {}, root).pipe(
  Layer.provide(DevTools.layer({ position: "BottomRight" }))
)

Layer.launch(Main).pipe(Effect.runFork)
