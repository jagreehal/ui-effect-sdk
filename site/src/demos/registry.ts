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

/** Every demo, by entry (`switch`) or showcase name (`showcase-settings`). */
export const demos: ReadonlyMap<string, DemoModule> = new Map(
  Object.entries(modules).map((
    [path, module]
  ) => [path.slice(2, -".ts".length).replace(/-demo$/, ""), module])
)
