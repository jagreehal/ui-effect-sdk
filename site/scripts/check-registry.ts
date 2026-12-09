/**
 * Installs the registry into a fresh app, as the Registry guide says, and
 * checks it works: a Vite app with Tailwind CSS, shadcn-effect's init, then
 * `shadcn add` for every example from a local copy of this registry. The app
 * must type-check, build, and run each example in Chromium with no errors.
 *
 * The app gets this repo's ui-effect-sdk, packed, in place of npm's, so the
 * check also passes on a release PR whose version isn't published yet.
 *
 * Needs the network: it installs from npm and shadcn-effect's registry.
 */
import { chromium } from "@playwright/test"
import { spawn } from "node:child_process"
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import * as path from "node:path"

const site = path.join(import.meta.dirname, "..")
const root = path.join(site, "..")
const port = 4199
const local = `http://localhost:${port}`

const contentTypes = new Map([
  [".js", "text/javascript"],
  [".css", "text/css"]
])

const examples = ["tree-demo", "token-input-demo", "color-picker-demo"]

// Async, so the registry server in this process can answer the CLI.
const run = (
  cwd: string,
  [command = "", ...args]: ReadonlyArray<string>,
  env: Readonly<Record<string, string>> = {}
) =>
  new Promise<void>((resolve, reject) => {
    spawn(command, args, {
      cwd,
      stdio: "inherit",
      env: { ...process.env, ...env }
    })
      .on("error", reject)
      .on("exit", (code) => {
        if (code === 0) {
          resolve()
        } else {
          reject(
            new Error(
              `${command} ${args.join(" ")} exited with ${String(code)}`
            )
          )
        }
      })
  })

// The registry, pointing at the local server.
await run(site, ["node", "scripts/build-registry.ts"], { SITE_URL: local })

const server = createServer((request, response) => {
  const file = path.join(
    site,
    "public",
    new URL(request.url ?? "/", local).pathname
  )

  readFile(file).then(
    (body) =>
      response.writeHead(200, { "content-type": "application/json" }).end(body),
    () => response.writeHead(404).end()
  )
}).listen(port)

const app = await mkdtemp(path.join(tmpdir(), "ui-effect-sdk-registry-"))

const files = {
  "package.json": JSON.stringify({
    name: "registry-check",
    private: true,
    type: "module"
  }),
  "index.html":
    "<!doctype html><html><body><div id=\"app\"></div><script type=\"module\" src=\"/src/main.ts\"></script></body></html>",
  "src/style.css": "@import \"tailwindcss\";\n",
  "vite.config.ts": [
    "import tailwindcss from \"@tailwindcss/vite\"",
    "import { defineConfig } from \"vite\"",
    "export default defineConfig({ resolve: { tsconfigPaths: true }, plugins: [tailwindcss()] })"
  ].join("\n"),
  "tsconfig.json": JSON.stringify({
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "bundler",
      lib: ["ES2022", "DOM", "DOM.Iterable"],
      types: ["vite/client"],
      strict: true,
      exactOptionalPropertyTypes: true,
      noEmit: true,
      skipLibCheck: true,
      verbatimModuleSyntax: true,
      paths: { "@/*": ["./src/*"] }
    },
    include: ["src"]
  }),
  "src/main.ts": [
    "import \"./style.css\"",
    "import \"@ui-sdk/web/tree\"",
    "import \"@ui-sdk/web/token-input\"",
    "import \"@ui-sdk/web/color-picker\"",
    "import { ColorPickerDemo } from \"@/components/examples/color-picker-demo\"",
    "import { TokenInputDemo } from \"@/components/examples/token-input-demo\"",
    "import { TreeDemo } from \"@/components/examples/tree-demo\"",
    "import { Effect, Layer } from \"effect\"",
    "import { BrowserHost } from \"effect/ui/html\"",
    "const node = () => document.getElementById(\"app\")!.appendChild(document.createElement(\"div\"))",
    "Layer.launch(Layer.mergeAll(",
    "  BrowserHost.mount(TreeDemo, {}, node()),",
    "  BrowserHost.mount(TokenInputDemo, {}, node()),",
    "  BrowserHost.mount(ColorPickerDemo, {}, node())",
    ")).pipe(Effect.runFork)"
  ].join("\n")
}

try {
  await mkdir(path.join(app, "src"))

  for (const [name, content] of Object.entries(files)) {
    await writeFile(path.join(app, name), content)
  }

  await run(root, ["pnpm", "build"])
  await run(root, [
    "pnpm",
    "pack",
    "--out",
    path.join(app, "ui-effect-sdk.tgz")
  ])
  await writeFile(
    path.join(app, "pnpm-workspace.yaml"),
    "overrides:\n  ui-effect-sdk: file:./ui-effect-sdk.tgz\n"
  )

  await run(app, ["pnpm", "add", "effect@^4.2.1"])
  await run(app, [
    "pnpm",
    "add",
    "-D",
    "tailwindcss",
    "@tailwindcss/vite",
    "vite",
    "typescript"
  ])
  await run(app, [
    "pnpm",
    "dlx",
    "shadcn@latest",
    "init",
    "https://www.shadcn-effect.com/r/init.json",
    "--yes"
  ])
  await run(app, [
    "pnpm",
    "dlx",
    "shadcn@latest",
    "add",
    ...examples.map((name) => `${local}/r/${name}.json`),
    "--yes"
  ])
  await run(app, ["pnpm", "exec", "tsc", "-p", "tsconfig.json"])
  await run(app, ["pnpm", "exec", "vite", "build"])

  // Serve the build and drive each example.
  const preview = createServer((request, response) => {
    const pathname = new URL(request.url ?? "/", local).pathname

    const file = path.join(
      app,
      "dist",
      pathname === "/" ? "index.html" : pathname
    )

    const type = contentTypes.get(path.extname(file)) ?? "text/html"

    readFile(file).then(
      (body) => response.writeHead(200, { "content-type": type }).end(body),
      () => response.writeHead(404).end()
    )
  }).listen(port + 1)

  const browser = await chromium.launch()
  const page = await browser.newPage()
  const errors: Array<string> = []

  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text())
    }
  })

  await page.goto(`http://localhost:${port + 1}/`)
  await page.getByRole("treeitem", { name: "app.ts" }).click()
  await page.getByText("Selected: src/app.ts").waitFor()
  await page.getByRole("button", { name: "Mention Kofi" }).click()
  await page.locator("[data-slot=token-input-host]", { hasText: "Kofi Mensah" })
    .waitFor()
  await page.getByRole("option").first().click()

  const color = await page.getByRole("textbox", { name: "Color" }).inputValue()

  await browser.close()
  preview.close()

  if (color !== "#ef4444" || errors.length > 0) {
    throw new Error(`color ${color}, errors: ${errors.join("; ")}`)
  }

  console.log(
    "registry check: installed, type-checked, built and ran every example"
  )
} finally {
  server.close()
  await rm(app, { recursive: true, force: true })
  // Back to the registry the site serves.
  await run(site, ["node", "scripts/build-registry.ts"])
}
