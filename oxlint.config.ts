import autoAntiSlop from "auto-anti-slop"
import { defineConfig } from "oxlint"

export default defineConfig({
  ...autoAntiSlop,
  ignorePatterns: [...autoAntiSlop.ignorePatterns, "dist/**"],
  overrides: [
    ...autoAntiSlop.overrides,
    // The generator is a build script: it reports what it wrote.
    { files: ["scripts/**"], rules: { "no-console": "off" } },
    // As in Effect UI: a side-effect import says why it's there.
    { files: ["example/**"], rules: { "import/no-unassigned-import": "error" } }
  ]
})
