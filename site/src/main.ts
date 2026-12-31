import { App } from "#site/App"
import { demos, items, styledDemos } from "#site/demos/registry"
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

const namesOf = (key: "demo" | "styled") =>
  Array.from(
    document.querySelectorAll<HTMLElement>(`[data-${key}]`),
    (node) => node.dataset[key] ?? ""
  )

const styled = namesOf("styled")

// Styled demos are lazy. Loaded now, they adopt the server's nodes with the
// rest of the page, before ui-sdk upgrades them.
await Promise.all(styled.map((name) => styledDemos.get(name)?.preload()))

Layer.launch(
  HtmlHydrate.hydrate(App, { route }, root, state)
).pipe(Effect.runFork)

// Define ui-sdk's elements once hydration has adopted the server's nodes, so
// ui-sdk upgrades the nodes Effect UI kept (see docs/server-rendering.md).
// Only the demos this page shows.
await defineElements([
  ...namesOf("demo").flatMap((name) => demos.get(name)?.entries ?? []),
  ...styled.flatMap((name) => items.get(name)?.entries ?? [])
])

// ui-sdk's agent bridge, as in the examples: try agent.snapshot() in the console.
const { createAgent } = await import("@ui-sdk/web/agent")

Object.assign(globalThis, { agent: createAgent() })
