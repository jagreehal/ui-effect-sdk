// Adapted from shadcn-effect (MIT, Copyright (c) 2026 Shadcn Labs); see LICENSE-THIRD-PARTY.md.
/**
 * Writes the shadcn registry into `public/r`:
 *
 * - `r/<name>.json`: every component and example, with its file and the
 *   packages and items it needs.
 * - `r/registry.json`: the index of every item.
 *
 * `lib/` imports resolve to shadcn-effect's items, so a project that uses
 * shadcn-effect shares one `cn`, `Icon` and icon set.
 * `SITE_URL=http://localhost:4000 node scripts/build-registry.ts` builds a
 * registry whose items point at a local server.
 */
import { Schema } from "effect"
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises"
import * as path from "node:path"
import {
  pascalCase,
  registryUrl,
  SHADCN_EFFECT_URL,
  sharedLib,
  SITE_URL
} from "../registry/meta.ts"

const site = path.join(import.meta.dirname, "..")
const base = "registry/new-york"
const out = path.join(site, "public/r")
const url = process.env["SITE_URL"] ?? SITE_URL

/** One file in `registry/items/*.json`: a component and its examples. */
const ItemMeta = Schema.Struct({
  name: Schema.String,
  title: Schema.String,
  description: Schema.String,
  file: Schema.String,
  examples: Schema.Array(
    Schema.Struct({ name: Schema.String, title: Schema.String })
  )
})

type ItemMeta = typeof ItemMeta.Type

const RootPackage = Schema.Struct({ version: Schema.String })

const SitePackage = Schema.Struct({
  dependencies: Schema.Struct({
    effect: Schema.String,
    "@ui-sdk/web": Schema.String
  })
})

const readJson = async <A>(schema: Schema.Codec<A, unknown>, file: string) =>
  Schema.decodeUnknownSync(Schema.fromJsonString(schema))(
    await readFile(file, "utf8")
  )

// The versions this repo builds and tests with.
const [root, sitePackage] = await Promise.all([
  readJson(RootPackage, path.join(site, "../package.json")),
  readJson(SitePackage, path.join(site, "package.json"))
])

const uiSdk = sitePackage.dependencies["@ui-sdk/web"]

const dependencies = [
  `effect@${sitePackage.dependencies.effect}`,
  `ui-effect-sdk@^${root.version}`,
  `@ui-sdk/web@${uiSdk}`,
  `@ui-sdk/core@${uiSdk}`
]

const itemFiles = (await readdir(path.join(site, "registry/items")))
  .filter((file) => file.endsWith(".json"))
  .toSorted()

const metas: ReadonlyArray<ItemMeta> = await Promise.all(
  itemFiles.map((file) =>
    readJson(ItemMeta, path.join(site, "registry/items", file))
  )
)

const known = new Set(metas.map((meta) => meta.name))

const shared = new Set(sharedLib)

const source = (file: string) => readFile(path.join(site, base, file), "utf8")

/** The registry items a file imports, as URLs: shadcn-effect's for `lib/`, this registry's for `ui/`. */
const itemsOf = (owner: string, code: string) => {
  const items = new Set<string>()

  for (const match of code.matchAll(
    /from "@\/registry\/new-york\/(ui|lib)\/([\w-]+)"/g
  )) {
    const [, kind, name] = match

    if (kind === "lib" && shared.has(name)) {
      items.add(registryUrl(name, SHADCN_EFFECT_URL))
    } else if (kind === "ui" && known.has(name)) {
      if (name !== owner) {
        items.add(registryUrl(name, url))
      }
    } else {
      throw new Error(
        `${owner} imports ${kind}/${name}, which isn't a registry item`
      )
    }
  }

  return [...items]
}

interface Entry {
  readonly name: string
  readonly title: string
  readonly description: string
  readonly file: string
}

const itemJson = async (
  entry: Entry,
  type: "registry:ui" | "registry:example",
  target: string | undefined
) => {
  const content = await source(entry.file)

  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: entry.name,
    type,
    title: entry.title,
    description: entry.description,
    dependencies,
    registryDependencies: itemsOf(entry.name, content),
    files: [{ path: `${base}/${entry.file}`, type, content, target }]
  }
}

const example = async (meta: ItemMeta, name: string, title: string) => {
  const file = `examples/${name}.ts`

  if (!(await source(file)).includes(`export const ${pascalCase(name)} =`)) {
    throw new Error(`${file} must export ${pascalCase(name)}`)
  }

  return itemJson(
    {
      name,
      title: `${meta.title}: ${title}`,
      description: meta.description,
      file
    },
    "registry:example",
    `components/examples/${name}.ts`
  )
}

const items = await Promise.all(
  metas.flatMap((meta) => [
    itemJson(meta, "registry:ui", undefined),
    ...meta.examples.map((entry) => example(meta, entry.name, entry.title))
  ])
)

await rm(out, { recursive: true, force: true })

await mkdir(out, { recursive: true })

await Promise.all(
  items.map((entry) =>
    writeFile(
      path.join(out, `${entry.name}.json`),
      `${JSON.stringify(entry, null, 2)}\n`
    )
  )
)

const index = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "ui-effect-sdk",
  homepage: url,
  items: items.map(({ name, type, title, description }) => ({
    name,
    type,
    title,
    description
  }))
}

await writeFile(
  path.join(out, "registry.json"),
  `${JSON.stringify(index, null, 2)}\n`
)

console.log(`registry: ${items.length} items at ${url}/r`)
