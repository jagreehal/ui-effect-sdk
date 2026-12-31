import { Array as Arr, Schema } from "effect"
import type { View } from "effect/ui"
import { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import { ItemMeta, pascalCase } from "../../registry/meta.ts"
import type { Demo as SwitchDemo } from "./switch-demo.ts"

/** A demo as the page renders it: no props, one per page per name. */
type DemoView = <Msg>(
  h: Html.H<Msg>,
  options: { readonly key?: string }
) => View.Child<Msg, never>

/** A registry example: a component with no props. */
type DemoComponent = typeof SwitchDemo

/** What a demo file exports: its component, and the ui-sdk entries it uses. */
interface DemoModule {
  readonly Demo: DemoView
  readonly entries: ReadonlyArray<string>
}

// SAFETY: every file the glob matches exports `Demo`, a component with no
// props, and `entries`; `pnpm site:check` type-checks each one.
const modules = import.meta.glob<DemoModule>(
  ["./*-demo.ts", "./showcase-*.ts"],
  { eager: true }
)

/** The registry's examples (`registry/new-york/examples/<entry>-demo.ts`), each exporting `PascalCase(file name)`. */
const examples = import.meta.glob<Partial<Record<string, DemoComponent>>>(
  "/registry/new-york/examples/*-demo.ts"
)

interface StyledDemo {
  readonly view: DemoView
  /** Loads the demo's chunk, so it hydrates with the page. */
  readonly preload: () => Promise<void>
}

/** The shadcn-styled examples, by item (`tree`), each in its own chunk. */
export const styledDemos: ReadonlyMap<string, StyledDemo> = new Map(
  Object.entries(examples).map(([path, load]) => {
    const file = path.slice(path.lastIndexOf("/") + 1, -".ts".length)
    const name = pascalCase(file)

    const demo = Component.lazy(name, async () => {
      const component = (await load())[name]

      if (component === undefined) {
        throw new Error(`${path} must export ${name}`)
      }

      return component
    })

    return [
      file.replace(/-demo$/, ""),
      {
        view: (h) =>
          demo(h, {
            fallback: (result) =>
              h.p.class("text-muted-foreground text-sm").children(
                result._tag === "Failure"
                  ? "Couldn't load this demo. Reload the page to try again."
                  : "Loading…"
              )
          }),
        preload: async () => {
          await demo.preload()
        }
      }
    ]
  })
)

/** The registry's items, by name: what the gallery lists. */
export const items: ReadonlyMap<string, ItemMeta> = new Map(
  Object.values(
    import.meta.glob("/registry/items/*.json", {
      eager: true,
      import: "default"
    })
  ).map((json) => {
    const item = Schema.decodeUnknownSync(ItemMeta)(json)

    return [item.name, item]
  })
)

/** The items with a gallery page, by category, both in alphabetical order. */
export const gallery: ReadonlyArray<
  readonly [string, ReadonlyArray<ItemMeta>]
> = Object.entries(
  Arr.groupBy(
    items.values(),
    (item) => item.category
  )
).map(([category, list]) =>
  [category, list.toSorted((a, b) => a.title.localeCompare(b.title))] as const
).toSorted(([a], [b]) => a.localeCompare(b))

/** Every demo, by entry (`switch`) or showcase name (`showcase-settings`). */
export const demos: ReadonlyMap<string, DemoModule> = new Map(
  Object.entries(modules).map((
    [path, module]
  ) => [path.slice(2, -".ts".length).replace(/-demo$/, ""), module])
)
