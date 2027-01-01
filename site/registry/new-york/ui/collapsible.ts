import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger
} from "ui-effect-sdk/collapsible"

/** `Collapsible.open` binds it to the Model. Register its elements once: `import "@ui-sdk/web/collapsible"`. */
export { Collapsible, CollapsibleTrigger }

/** What opens and closes. One that starts open takes `class: "not-[:defined]:block"`, so it shows before its script runs. */
export const CollapsibleContent = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  CollapsiblePanel(h).class(
    cn("block not-[:defined]:hidden [&[hidden]]:hidden", options.class)
  )
