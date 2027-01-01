import type { IconData } from "@/registry/new-york/lib/icon"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDashedIcon
} from "@/registry/new-york/lib/icons"
import type { TraceStatus } from "@/registry/new-york/ui/trace"
import { TraceFold, TraceLine, TraceTitle } from "@/registry/new-york/ui/trace"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

const icons: Record<TraceStatus, IconData> = {
  running: CircleDashedIcon,
  done: CircleCheckIcon,
  error: CircleAlertIcon,
  pending: CircleDashedIcon
}

/**
 * A piece of the agent's work, inside a `Trace`, that opens onto the steps it
 * took. Write the state into the title, since the color alone doesn't say it:
 *
 * `Task(h, { status: "running", title: "Updating the footer", open: model.open, onToggle: (open) => Message.ToggledTask({ open }) }, TaskStep(h).children("Read Footer.ts"))`
 */
export const Task = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly status: TraceStatus
    readonly title: string
    readonly open: boolean
    readonly onToggle: (open: boolean) => Msg
  },
  ...steps: View.Children<Msg, never>
) =>
  TraceFold(h, {
    line: TraceLine(h, { status: options.status }).children(
      Icon(h, icons[options.status]),
      TraceTitle(h).children(options.title)
    ),
    open: options.open,
    onToggle: options.onToggle
  }, ...steps)

/** One step: `TaskStep(h).children("Searched for ", TaskFile(h).children("Footer.ts"))`. */
export const TaskStep = <Msg>(
  h: Html.H<Msg>,
  options: { readonly status?: "done" | "error" | undefined } = {}
) =>
  h.p.class("data-[status=error]:text-destructive").attr(
    "data-status",
    options.status ?? "done"
  )

/** A file's name inside a step. */
export const TaskFile = <Msg>(h: Html.H<Msg>) =>
  h.code.class(
    "bg-muted text-foreground rounded-md px-1.5 py-0.5 font-mono text-xs"
  )
