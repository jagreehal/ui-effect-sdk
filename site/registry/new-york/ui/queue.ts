import { Icon } from "@/registry/new-york/lib/icon"
import {
  CircleCheckIcon,
  CircleDashedIcon,
  CircleIcon
} from "@/registry/new-york/lib/icons"
import {
  ListChecksIcon,
  ListTodoIcon
} from "@/registry/new-york/lib/more-icons"
import { TraceFold, TraceLine, TraceTitle } from "@/registry/new-york/ui/trace"
import type { Html } from "effect/ui/html"

export interface QueueItem {
  readonly id: string
  readonly title: string
}

/**
 * One section of an agent's to-do list, inside a `Trace`: its count, opening
 * onto its items. `current` is the id of the item it's working on:
 *
 * `QueueSection(h, { kind: "todo", items: model.todo, current: "auth", open: model.open, onToggle: (open) => Message.ToggledTodo({ open }) })`
 */
export const QueueSection = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly kind: "todo" | "completed"
    readonly items: ReadonlyArray<QueueItem>
    readonly current?: string | undefined
    readonly open: boolean
    readonly onToggle: (open: boolean) => Msg
  }
) => {
  const { current, items, kind } = options
  const completed = kind === "completed"
  const waiting = completed ? CircleCheckIcon : CircleIcon
  const idle = completed ? "done" : "pending"

  return TraceFold(
    h,
    {
      line: TraceLine(h).children(
        Icon(h, completed ? ListChecksIcon : ListTodoIcon),
        TraceTitle(h).children(
          `${items.length} ${completed ? "completed" : "to do"}`
        )
      ),
      open: options.open,
      onToggle: options.onToggle
    },
    h.ul.class("flex flex-col gap-2").children(
      items.map(({ id, title }) => {
        const working = id === current

        return h.li.key(id).children(
          TraceLine(h, { status: working ? "running" : idle }).children(
            Icon(h, working ? CircleDashedIcon : waiting),
            working &&
              h.span.class("sr-only").children("In progress: "),
            TraceTitle(h).children(title)
          )
        )
      })
    )
  )
}
