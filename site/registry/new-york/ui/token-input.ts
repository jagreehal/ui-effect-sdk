import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  TokenInput,
  TokenInputEditor as TokenInputEditorElement
} from "ui-effect-sdk/token-input"

/**
 * The token input's binding: `TokenInput.value(schema, ...)` binds its text
 * and tokens to the Model. Register its elements once, at the app's entry
 * point: `import "@ui-sdk/web/token-input"`.
 */
export { TokenInput }

interface ClassOption {
  readonly class?: string | undefined
}

/** The input: `TokenInputRoot(h).pipe(TokenInput.value(Draft, ...)).children(TokenInputEditor(h))`. */
export const TokenInputRoot = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => TokenInput(h).class(cn("block w-full", options.class))

/**
 * The text people edit, in a textarea's look. ui-sdk renders each token in a
 * `[data-slot=token-input-host]` element, styled here as a chip.
 * `.attr("placeholder", "...")` shows while it's empty.
 */
export const TokenInputEditor = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  TokenInputEditorElement(h).class(
    cn(
      "border-input dark:bg-input/30 focus-visible:border-ring focus-visible:ring-ring/50 data-empty:before:text-muted-foreground relative block min-h-16 w-full rounded-md border bg-transparent px-2.5 py-2 text-base leading-6 shadow-xs outline-none focus-visible:ring-[3px] data-disabled:cursor-not-allowed data-disabled:opacity-50 data-empty:before:pointer-events-none data-empty:before:absolute data-empty:before:content-[attr(aria-placeholder)] md:text-sm",
      "**:data-[slot=token-input-host]:bg-secondary **:data-[slot=token-input-host]:text-secondary-foreground **:data-[slot=token-input-host]:inline-flex **:data-[slot=token-input-host]:h-5.5 **:data-[slot=token-input-host]:items-center **:data-[slot=token-input-host]:gap-1 **:data-[slot=token-input-host]:rounded-md **:data-[slot=token-input-host]:px-2 **:data-[slot=token-input-host]:align-[1px] **:data-[slot=token-input-host]:text-xs **:data-[slot=token-input-host]:font-medium **:data-[slot=token-input-host]:whitespace-nowrap **:data-[slot=token-input-host]:data-selected:ring-2 **:data-[slot=token-input-host]:data-selected:ring-ring **:data-[slot=token-input-host]:data-pending:text-muted-foreground **:data-[slot=token-input-host]:data-unresolved:text-muted-foreground",
      options.class
    )
  )
