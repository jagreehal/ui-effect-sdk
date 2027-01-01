import { Icon } from "@/registry/new-york/lib/icon"
import {
  CircleCheckIcon,
  CircleDashedIcon,
  CircleIcon
} from "@/registry/new-york/lib/icons"
import { RouteIcon } from "@/registry/new-york/lib/more-icons"
import {
  TraceDescription,
  TraceFold,
  TraceLine,
  TraceTitle
} from "@/registry/new-york/ui/trace"
import type { Html } from "effect/ui/html"

const looks = {
  done: { icon: CircleCheckIcon, status: "done", word: "Done: " },
  current: {
    icon: CircleDashedIcon,
    status: "running",
    word: "In progress: "
  },
  later: { icon: CircleIcon, status: "pending", word: "Not started: " }
} as const

const lookOf = (index: number, done: number) => {
  if (index < done) {
    return looks.done
  }

  return index === done ? looks.current : looks.later
}

/**
 * The steps an agent settled on, inside a `Trace`, and how far it is. `done`
 * counts the finished steps; the one after them is in progress:
 *
 * `Plan(h, { title: "Move to pnpm", steps: ["Import the lockfile", "Update CI"], done: model.done, open: model.open, onToggle: (open) => Message.ToggledPlan({ open }) })`
 */
export const Plan = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly title: string
    /** Why the plan is this one, above its steps. */
    readonly summary?: string | undefined
    readonly steps: ReadonlyArray<string>
    readonly done: number
    readonly open: boolean
    readonly onToggle: (open: boolean) => Msg
  }
) => {
  const { done, steps, summary } = options

  return TraceFold(
    h,
    {
      line: TraceLine(h, { status: done < steps.length ? "running" : "done" })
        .children(
          Icon(h, RouteIcon),
          TraceTitle(h).children(`Plan: ${options.title}`),
          TraceDescription(h).children(`${done} of ${steps.length} done`)
        ),
      open: options.open,
      onToggle: options.onToggle
    },
    summary !== undefined && h.p.children(summary),
    h.ol.class("flex flex-col gap-2").children(
      steps.map((step, index) => {
        const look = lookOf(index, done)

        return h.li.key(String(index)).children(
          TraceLine(h, { status: look.status }).children(
            Icon(h, look.icon),
            h.span.class("sr-only").children(look.word),
            TraceTitle(h).children(step)
          )
        )
      })
    )
  )
}
