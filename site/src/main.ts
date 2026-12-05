// Adapted from shadcn-effect (MIT, Copyright (c) 2026 Shadcn Labs); see LICENSE-THIRD-PARTY.md.
import { App } from "#site/App"
import { demos } from "#site/demos/registry"
import { defineElements } from "#site/elements"
import { AppRoute } from "#site/routes"
import { Effect, Layer, Option, Schema } from "effect"
import { HtmlHydrate } from "effect/ui/html"

const root = document.getElementById("root")
const stateNode = document.getElementById("state")

if (root === null || stateNode === null) {
  throw new Error("the page has no #root or #state")
}

// The state the server shipped beside its HTML.
const State = Schema.fromJsonString(
  Schema.Record(Schema.String, Schema.Unknown)
)

const state = Schema.decodeUnknownSync(State)(stateNode.textContent)

const route = Option.getOrElse(
  AppRoute.parse(location.pathname.replace(/\.html$/, "")),
  () => AppRoute.NotFound({ params: { "*": "" } })
)

Layer.launch(
  HtmlHydrate.hydrate(App, { route }, root, state)
).pipe(Effect.runFork)

// Define ui-sdk's elements once hydration has adopted the server's nodes, so
// ui-sdk upgrades the nodes Effect UI kept (see docs/server-rendering.md).
// Only the demos this page shows.
const names = new Set(
  Array.from(
    document.querySelectorAll<HTMLElement>("[data-demo]"),
    (node) => node.dataset["demo"] ?? ""
  )
)

await defineElements(
  Array.from(names, (name) => demos.get(name)?.entries ?? []).flat()
)

// ui-sdk's agent bridge, as in the examples: try agent.snapshot() in the console.
const { createAgent } = await import("@ui-sdk/web/agent")

Object.assign(globalThis, { agent: createAgent() })
