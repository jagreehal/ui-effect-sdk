import { Schema } from "effect"
import { readdirSync, readFileSync } from "node:fs"
import * as path from "node:path"
import { ItemMeta } from "../registry/meta.ts"

const dir = path.join(import.meta.dirname, "../registry/items")

/** Every registry item, from its file, in name order. */
export const registryItems: ReadonlyArray<ItemMeta> = readdirSync(dir)
  .filter((file) => file.endsWith(".json"))
  .toSorted()
  .map((file) =>
    Schema.decodeUnknownSync(Schema.fromJsonString(ItemMeta))(
      readFileSync(path.join(dir, file), "utf8")
    )
  )
