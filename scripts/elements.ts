// Reads the installed @ui-sdk/web's custom-elements.json: what
// scripts/generate.ts binds, scripts/report.ts compares and the contract suite
// (example/e2e/contract.spec.ts) drives.
import { Schema } from "effect"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { elementsByEntry, Manifest } from "./manifest.ts"

const require = createRequire(import.meta.url)
const webDir = dirname(require.resolve("@ui-sdk/web/package.json"))
const read = (file: string): string => readFileSync(join(webDir, file), "utf8")

/** The installed @ui-sdk/web version. */
export const { version } = Schema.decodeUnknownSync(
  Schema.fromJsonString(Schema.Struct({ version: Schema.String }))
)(read("package.json"))

/** Each entry's elements, in manifest order. */
export const byEntry = elementsByEntry(
  Schema.decodeUnknownSync(Schema.fromJsonString(Manifest))(
    read("custom-elements.json")
  )
)
