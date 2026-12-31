import type { IconData } from "@/registry/new-york/lib/icon"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  ChevronDownIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  LoaderIcon
} from "@/registry/new-york/lib/icons"
import { CodeXmlIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Badge } from "@/registry/new-york/ui/badge"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/registry/new-york/ui/collapsible"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * Code an agent ran, on a card that folds:
 * `SandboxRun(h).pipe(Collapsible.open(model.open, (open) => Message.ToggledRun({ open }))).children(SandboxRunHeader(h, { title: "tides.py", state: "completed" }), SandboxRunContent(h).children(Tabs(h)...))`.
 * Register its elements once: `import "@ui-sdk/web/collapsible"`.
 */
export const SandboxRun = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  Collapsible(h).class(
    cn(
      "bg-card text-card-foreground block w-full min-w-0 overflow-hidden rounded-xl border text-sm",
      options.class
    )
  )

export { Collapsible }

const states: Record<
  "running" | "completed" | "failed",
  { readonly word: string; readonly icon: IconData; readonly class: string }
> = {
  running: {
    word: "Running",
    icon: LoaderIcon,
    class:
      "bg-secondary text-secondary-foreground [&>svg]:animate-spin motion-reduce:[&>svg]:animate-none"
  },
  completed: {
    word: "Completed",
    icon: CircleCheckIcon,
    class: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
  },
  failed: {
    word: "Failed",
    icon: CircleAlertIcon,
    class: "bg-destructive/10 text-destructive dark:bg-destructive/20"
  }
}

export type SandboxRunState = keyof typeof states

/** The file and how the run went. Pressing it folds the card. */
export const SandboxRunHeader = <Msg>(
  h: Html.H<Msg>,
  options: { readonly title: string; readonly state: SandboxRunState }
) => {
  const state = states[options.state]

  return CollapsibleTrigger(h)(
    h.button
      .class(
        "group/sandbox-run hover:bg-muted/50 focus-visible:ring-ring/50 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-start outline-none focus-visible:ring-3 focus-visible:ring-inset"
      )
      .attr("type", "button")
      .children(
        Icon(h, CodeXmlIcon, {
          class: "text-muted-foreground size-4 shrink-0"
        }),
        h.span.class("truncate font-medium").children(options.title),
        Badge(h, { class: state.class }).children(
          Icon(h, state.icon),
          state.word
        ),
        Icon(h, ChevronDownIcon, {
          class:
            "text-muted-foreground ms-auto size-4 shrink-0 transition-transform group-aria-expanded/sandbox-run:rotate-180 motion-reduce:transition-none"
        })
      )
  )
}

/** What the header folds away: the code, the console and any files, in `Tabs`. */
export const SandboxRunContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => CollapsibleContent(h, { class: cn("border-t", options.class) })
