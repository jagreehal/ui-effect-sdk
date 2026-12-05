// Server-renders the Payment page into example/ssr.html, which ssr-main.ts
// hydrates in the browser: pnpm prerender, then open /ssr.html under pnpm dev.
import { Effect } from "effect"
import { HtmlServer } from "effect/ui/html"
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { Payment } from "../src/Payment.ts"

const dir = join(import.meta.dirname, "..")
const rendered = await Effect.runPromise(HtmlServer.renderToHtml(Payment, {}))

const page = HtmlServer.document(
  readFileSync(join(dir, "ssr-template.html"), "utf8"),
  rendered
)

writeFileSync(join(dir, "ssr.html"), page)

process.stdout.write(`wrote example/ssr.html (${String(page.length)} bytes)\n`)
