import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

/** A demo as the page renders it: no props, one per page per name. */
type DemoView = <Msg>(
  h: Html.H<Msg>,
  options: { readonly key?: string }
) => View.Child<Msg, never>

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
const examples = import.meta.glob<Partial<Record<string, DemoView>>>(
  "/registry/new-york/examples/*-demo.ts",
  { eager: true }
)

const pascalCase = (name: string) =>
  name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("")

/** The shadcn-styled examples, by entry (`tree`). */
export const styledDemos: ReadonlyMap<string, DemoView> = new Map(
  Object.entries(examples).flatMap(([path, module]) => {
    const name = path.slice(path.lastIndexOf("/") + 1, -".ts".length)
    const view = module[pascalCase(name)]

    return view === undefined ? [] : [[name.replace(/-demo$/, ""), view]]
  })
)

/** Every demo, by entry (`switch`) or showcase name (`showcase-settings`). */
export const demos: ReadonlyMap<string, DemoModule> = new Map(
  Object.entries(modules).map((
    [path, module]
  ) => [path.slice(2, -".ts".length).replace(/-demo$/, ""), module])
)
