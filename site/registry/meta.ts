/** Registry facts shared by the site, its scripts and its browser tests. */
import { Schema } from "effect"

/** Where the site, and so the registry under `/r`, is served. */
export const SITE_URL = "https://jagreehal.github.io/ui-effect-sdk"

export const registryUrl = (name: string, site: string = SITE_URL): string =>
  `${site}/r/${name}.json`

/** shadcn-effect's registry: the items install its `cn`, `Icon` and icons. */
export const SHADCN_EFFECT_URL = "https://www.shadcn-effect.com"

/** shadcn-effect's library items, which the components import from `lib/`. */
export const sharedLib: ReadonlyArray<string> = ["utils", "icon", "icons"]

/** This registry's own `lib/<name>.ts` files. An entry here serves one. */
export const ownLib = [
  {
    name: "more-icons",
    title: "More icons",
    description: "More Lucide icons, for the gallery's components."
  },
  {
    name: "close-on-escape",
    title: "Close on Escape",
    description: "Closes a floating part on Escape."
  },
  {
    name: "drag",
    title: "Drag",
    description: "Drags an element with a finger, a pen or the mouse."
  }
]

/** shadcn's shape: a rule, such as `@keyframes beam`, to its rules or declarations. */
export interface CssRules {
  readonly [name: string]: string | CssRules
}

const CssRules: Schema.Codec<CssRules> = Schema.Record(
  Schema.String,
  Schema.Union([
    Schema.String,
    Schema.suspend((): Schema.Codec<CssRules> => CssRules)
  ])
)

/** `registry/items/<name>.json`: the component `ui/<name>.ts` and its example, `examples/<name>-demo.ts`. */
export const ItemMeta = Schema.Struct({
  name: Schema.String,
  title: Schema.String,
  description: Schema.String,
  /** The gallery's section. */
  category: Schema.String,
  /** The `@ui-sdk/web` entries its example registers. */
  entries: Schema.Array(Schema.String),
  /** CSS the item adds to a project, such as its keyframes. */
  css: Schema.optionalKey(CssRules)
})

export type ItemMeta = typeof ItemMeta.Type

/** `tree` to `tree-demo`: the name of an item's example. */
export const demoName = (name: string): string => `${name}-demo`

/** `tree-demo` to `TreeDemo`: the name an example file exports. */
export const pascalCase = (name: string): string =>
  name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("")
