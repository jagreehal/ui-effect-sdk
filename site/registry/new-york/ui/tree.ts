import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  Tree,
  TreeGroup as TreeGroupElement,
  TreeItem as TreeItemElement,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel
} from "ui-effect-sdk/tree"

/**
 * The tree's bindings: `Tree.value`, `Tree.expanded` and `Tree.checked`
 * bind its keys to the Model. Register its elements once, at the app's entry
 * point: `import "@ui-sdk/web/tree"`.
 */
export { Tree }

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The tree: `TreeRoot(h).attr("aria-label", "Files").pipe(Tree.value(...))`,
 * with `TreeItem`s as its children.
 */
export const TreeRoot = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  Tree(h).class(
    cn(
      "bg-card text-card-foreground flex w-72 max-w-full flex-col gap-px rounded-xl border p-1 text-sm shadow-xs",
      options.class
    )
  )

/**
 * One item, with a unique `value`: `TreeItem(h).attr("value", "src")`. Its
 * children are a `TreeLabel` and, for a branch, a `TreeGroup`.
 */
export const TreeItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  TreeItemElement(h).class(
    cn(
      "block outline-none focus-visible:*:data-[slot=tree-label]:ring-ring/50 focus-visible:*:data-[slot=tree-label]:ring-[3px]",
      options.class
    )
  )

/**
 * The item's row: a `TreeIndicator` for a branch, an icon and its name.
 * Each level indents by 1rem, from ui-sdk's `--tree-level`.
 */
export const TreeLabel = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  TreeItemLabel(h).class(
    cn(
      "hover:bg-accent hover:text-accent-foreground data-selected:bg-accent data-selected:text-accent-foreground [&>svg]:text-muted-foreground flex h-8 items-center gap-2 rounded-md ps-[calc(0.5rem+(var(--tree-level,1)-1)*1rem)] pe-2 whitespace-nowrap select-none not-data-branch:ps-[calc(2rem+(var(--tree-level,1)-1)*1rem)] data-current:font-medium data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
      options.class
    )
  )

/** The chevron of a branch, turned while it's expanded. Put it first in the `TreeLabel`. */
export const TreeIndicator = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  TreeItemIndicator(h).class(
    cn(
      "text-muted-foreground inline-grid size-4 shrink-0 place-items-center transition-transform data-expanded:rotate-90 rtl:rotate-180 rtl:data-expanded:rotate-90",
      options.class
    )
  )

/**
 * A tri-state checkbox for a tree with `checkable`, inside the `TreeLabel`.
 * Give it two icons, the check first and the dash second:
 * `TreeCheckbox(h).children(Icon(h, CheckIcon), Icon(h, MinusIcon))`.
 */
export const TreeCheckbox = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  TreeItemCheckbox(h).class(
    cn(
      "border-input dark:bg-input/30 data-checked:bg-primary data-checked:text-primary-foreground data-checked:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground data-indeterminate:border-primary inline-grid size-4 shrink-0 place-items-center rounded-[4px] border shadow-xs [&>svg]:hidden [&>svg]:size-3.5 data-checked:[&>svg:first-child]:block data-indeterminate:[&>svg:last-child]:block",
      options.class
    )
  )

/** A branch's children: `TreeGroup(h).children(...items)`. ui-sdk hides it while the branch is collapsed. */
export const TreeGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  TreeGroupElement(h).class(
    cn("flex flex-col gap-px [&[hidden]]:hidden", options.class)
  )
