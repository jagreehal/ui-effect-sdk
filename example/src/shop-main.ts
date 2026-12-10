// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/drawer"
import { DevTools } from "@effect/ui-devtools"
import { createAgent } from "@ui-sdk/web/agent"
import { Effect, Layer } from "effect"
import { FetchHttpClient } from "effect/http"
import { BrowserHost } from "effect/ui/html"
import { Shop } from "./Shop.ts"

// Lets an agent act on the page.
Object.assign(globalThis, { agent: createAgent() })

const root = document.querySelector("#root")

if (root === null) {
  throw new Error("shop.html has no #root")
}

const Main = BrowserHost.mount(Shop, {}, root).pipe(
  Layer.provide([
    FetchHttpClient.layer,
    DevTools.layer({ position: "BottomRight" })
  ])
)

Layer.launch(Main).pipe(Effect.runFork)
