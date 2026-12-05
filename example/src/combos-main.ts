// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/accordion"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/combobox"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/dialog"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/drawer"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/menu"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/number-input"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/popover"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/select"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/switch"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/tabs"
import { createAgent } from "@ui-sdk/web/agent"
import { Effect, Layer } from "effect"
import { BrowserHost } from "effect/ui/html"
import { Combos } from "./Combos.ts"

Object.assign(globalThis, { agent: createAgent() })

const root = document.querySelector("#root")

if (root === null) {
  throw new Error("combos.html has no #root")
}

Layer.launch(BrowserHost.mount(Combos, {}, root)).pipe(Effect.runFork)
