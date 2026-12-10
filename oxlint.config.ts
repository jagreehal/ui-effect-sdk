import autoAntiSlop from "auto-anti-slop"
import { defineConfig } from "oxlint"

export default defineConfig({
  ...autoAntiSlop,
  ignorePatterns: [
    ...autoAntiSlop.ignorePatterns,
    "dist/**",
    // Copies of shadcn-effect's helpers, kept as they are.
    "site/registry/new-york/lib/**"
  ],
  overrides: [
    ...autoAntiSlop.overrides,
    // The generator is a build script: it reports what it wrote.
    {
      files: ["scripts/**", "site/scripts/**", "evals/run.ts"],
      rules: { "no-console": "off" }
    },
    // Registry components follow shadcn-effect's shape: each part returns the
    // element builder Effect UI infers, so callers keep chaining.
    {
      files: ["site/registry/new-york/ui/**"],
      rules: { "typescript/explicit-module-boundary-types": "off" }
    },
    // As in Effect UI: a side-effect import says why it's there.
    { files: ["example/**"], rules: { "import/no-unassigned-import": "error" } }
  ]
})
