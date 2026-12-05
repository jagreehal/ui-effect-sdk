import { Schema } from "effect"

/** The frontmatter of every page in the repo's docs/ folder. */
export const DocFrontmatter = Schema.Struct({
  title: Schema.String,
  description: Schema.String
})
