// Adapted from shadcn-effect (MIT, Copyright (c) 2026 Shadcn Labs); see LICENSE-THIRD-PARTY.md.
/** Registry facts shared by the site and `scripts/build-registry.ts`. */

/** Where the site, and so the registry under `/r`, is served. */
export const SITE_URL = "https://jagreehal.github.io/ui-effect-sdk"

export const registryUrl = (name: string, site: string = SITE_URL): string =>
  `${site}/r/${name}.json`

/** shadcn-effect's registry: the items install its `cn`, `Icon` and icons. */
export const SHADCN_EFFECT_URL = "https://www.shadcn-effect.com"

/** shadcn-effect's library items, which the components import from `lib/`. */
export const sharedLib: ReadonlyArray<string> = ["utils", "icon", "icons"]

/** `tree-demo` to `TreeDemo`: the name an example file exports. */
export const pascalCase = (name: string): string =>
  name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("")
