import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

// Every place that tells someone how to install says the same thing.
const INSTALL =
  "effect@^4.2.1 @ui-sdk/web@0.1.0-beta.24 @ui-sdk/core@0.1.0-beta.24 ui-effect-sdk"

const files = [
  "README.md",
  "AGENTS.md",
  "skills/ui-effect-sdk/references/setup.md",
  "docs/getting-started.md",
  "skills/ui-effect-sdk/SKILL.md",
  "site/src/components/CopyPrompt.ts",
  "site/src/pages/HomePage.ts"
]

describe("install instructions", () => {
  it.each(files)("%s gives the shared install command", (path) => {
    const text = readFileSync(path, "utf8")
    expect(text).toContain(INSTALL)
    expect(text).not.toContain("file:../")
  })
})
