// Register the elements once, at your app's entry point: import "@ui-sdk/web/tabs"
import { Sandbox } from "@/registry/new-york/ui/sandbox"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

const files = [
  {
    name: "index.html",
    code: `<!doctype html>
<link rel="stylesheet" href="styles.css">
<main>
  <h1>Fog signal</h1>
  <p>Sound it for a boat you can't see.</p>
  <button id="horn">Sound the horn</button>
  <p id="count">Not sounded yet</p>
</main>
<script src="script.js"></script>`
  },
  {
    name: "styles.css",
    code: `:root { color-scheme: light dark }

body {
  display: grid;
  place-items: center;
  font-family: system-ui;
  text-align: center;
}

button {
  padding: 10px 18px;
  border: 0;
  border-radius: 99px;
  background: #b45309;
  color: white;
  font: inherit;
}`
  },
  {
    name: "script.js",
    code: `let sounded = 0

document.querySelector("#horn").onclick = () => {
  sounded += 1
  document.querySelector("#count").textContent = "Sounded " + sounded + " times"
  console.log("Horn", sounded)
}

console.log("Fog signal ready")`
  }
]

export const SandboxDemo = Html.component({
  name: "SandboxDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) => Sandbox(h, { key: "sandbox", props: { files } })
})
