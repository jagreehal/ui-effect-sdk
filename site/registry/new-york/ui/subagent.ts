import { Icon } from "@/registry/new-york/lib/icon"
import {
  CircleAlertIcon,
  CircleCheckIcon,
  LoaderIcon
} from "@/registry/new-york/lib/icons"
import {
  Trace,
  TraceDescription,
  TraceFold,
  TraceLine,
  TraceTitle
} from "@/registry/new-york/ui/trace"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

const looks = {
  running: { verb: "Running", icon: LoaderIcon, status: "running" },
  done: { verb: "Ran", icon: CircleCheckIcon, status: "done" },
  failed: { verb: "Failed to run", icon: CircleAlertIcon, status: "error" }
} as const

export type SubagentState = keyof typeof looks

/**
 * Work handed to another agent, inside a `Trace`. It opens onto that agent's
 * own calls, then `finding`, what it reported back:
 *
 * `Subagent(h, { name: "research", state: "running", open: model.open, onToggle: (open) => Message.ToggledRun({ open }) }, Tool(h, ...))`
 */
export const Subagent = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly name: string
    readonly state: SubagentState
    /** How long it took, such as `48s`. */
    readonly duration?: string | undefined
    readonly finding?: string | undefined
    readonly open: boolean
    readonly onToggle: (open: boolean) => Msg
  },
  ...calls: View.Children<Msg, never>
) => {
  const { duration, finding, name, state } = options
  const { icon, status, verb } = looks[state]

  return TraceFold(
    h,
    {
      line: TraceLine(h, { status }).children(
        Icon(h, icon, {
          class: state === "running"
            ? "size-4 animate-spin motion-reduce:animate-none"
            : undefined
        }),
        TraceTitle(h).children(`${verb} the ${name} subagent`),
        duration !== undefined && TraceDescription(h).children(duration)
      ),
      open: options.open,
      onToggle: options.onToggle
    },
    Trace(h).children(...calls),
    finding !== undefined && h.p.children(finding)
  )
}
