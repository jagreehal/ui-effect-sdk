// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import { WebPreview } from "@/registry/new-york/ui/web-preview"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

const page = (body: string) => `<!doctype html>
<style>
  :root { color-scheme: light dark }
  body { margin: 0; font: 15px/1.6 system-ui; background: light-dark(#fff, #0c1a1f); color: light-dark(#10282f, #e4eff2) }
  nav { display: flex; gap: 16px; padding: 12px 20px; border-bottom: 1px solid light-dark(#d9e4e7, #24393f) }
  main { padding: 20px; max-width: 34em }
  h1 { margin: 0 0 6px; font-size: 24px; line-height: 1.2 }
  a { color: inherit } p { margin: 0 0 14px }
  button { font: inherit; font-weight: 600; padding: 7px 14px; border: 0; border-radius: 8px; background: #0f766e; color: #fff }
</style>
<nav><strong>Low Water</strong><a href="/">Tides</a><a href="/berths">Berths</a></nav>
<main>${body}</main>`

const pages = {
  "/": page(`<h1>High tide at 10:12</h1>
<p>The bar is deep enough for most boats until noon.</p>
<button>Check my boat</button>
<script>
  console.log("Loaded the tide table")
  console.warn("No reading from the outer buoy since 08:40")
  document.querySelector("button").onclick = () => console.log("A 1.8 m draught can cross until 12:20")
</script>`),
  "/berths": page(`<h1>Three berths free</h1>
<p>A4, B12 and C1, from tonight.</p>
<button>Book B12</button>
<script>
  document.querySelector("button").onclick = () => { throw new Error("Booking isn't built yet") }
</script>`)
}

export const WebPreviewDemo = Html.component({
  name: "WebPreviewDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    WebPreview(h, {
      key: "preview",
      props: { origin: "http://localhost:3000", pages }
    })
})
