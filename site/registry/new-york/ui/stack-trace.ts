import { Icon } from "@/registry/new-york/lib/icon"
import { TerminalIcon } from "@/registry/new-york/lib/icons"
import { FileCodeIcon, LayersIcon } from "@/registry/new-york/lib/more-icons"
import {
  Trace,
  TraceFold,
  TraceLine,
  TraceTitle
} from "@/registry/new-york/ui/trace"
import type { Html } from "effect/ui/html"

export interface StackFrame {
  /** `seedUsers in db/seed.ts:27`, or the file alone for an anonymous function. */
  readonly text: string
  /** From your code, not a package, the runtime or a built-in. */
  readonly own: boolean
}

/**
 * A V8 stack, as Node and Chromium write it, split into its message and frames.
 * The `name@file` frames of Firefox and Safari stay in the message.
 */
export const parseStack = (stack: string) => {
  const message: Array<string> = []
  const frames: Array<StackFrame> = []

  for (const line of stack.trim().split("\n")) {
    const at = /^\s*at (.+)$/.exec(line)?.[1]

    if (at === undefined) {
      message.push(line)

      continue
    }

    const named = /^(.*) \((.*)\)$/.exec(at)
    const place = (named?.[2] ?? at).replace(/:\d+$/, "")

    frames.push({
      text: named === null ? place : `${named[1]} in ${place}`,
      own: /:\d+$/.test(place) && !/node_modules|^node:/.test(place)
    })
  }

  return { message: message.join("\n"), frames }
}

/**
 * A crash, inside a `Trace`: its message, your frames, and the frames of
 * packages and the runtime folded behind a count:
 *
 * `StackTrace(h, { stack: error.stack, open: model.open, onToggle: (open) => Message.ToggledCrash({ open }), othersOpen: model.others, onToggleOthers: (open) => Message.ToggledOthers({ open }) })`
 */
export const StackTrace = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly stack: string
    readonly open: boolean
    readonly onToggle: (open: boolean) => Msg
    readonly othersOpen: boolean
    readonly onToggleOthers: (open: boolean) => Msg
  }
) => {
  const { frames, message } = parseStack(options.stack)
  const own = frames.filter((frame) => frame.own)
  const others = frames.filter((frame) => !frame.own)

  return TraceFold(
    h,
    {
      line: TraceLine(h, { status: "error" }).children(
        Icon(h, TerminalIcon),
        TraceTitle(h).children(`Failed: ${message.split("\n")[0]}`)
      ),
      open: options.open,
      onToggle: options.onToggle
    },
    h.p.class(
      "text-destructive font-mono text-xs whitespace-pre-wrap"
    ).attr("dir", "ltr").children(message),
    h.ul.class("flex flex-col gap-2").children(
      own.map(({ text }, index) =>
        h.li.key(String(index)).children(
          TraceLine(h).children(
            Icon(h, FileCodeIcon),
            TraceTitle(h).attr("dir", "ltr").children(text)
          )
        )
      )
    ),
    others.length > 0 &&
      Trace(h).children(
        TraceFold(
          h,
          {
            line: TraceLine(h).children(
              Icon(h, LayersIcon),
              TraceTitle(h).children(
                `${others.length} framework ${
                  others.length === 1 ? "frame" : "frames"
                }`
              )
            ),
            open: options.othersOpen,
            onToggle: options.onToggleOthers
          },
          h.pre
            .class(
              "focus-visible:ring-ring/50 overflow-x-auto rounded-md font-mono text-xs leading-relaxed outline-none focus-visible:ring-3"
            )
            .attrs({
              dir: "ltr",
              tabindex: "0",
              role: "region",
              "aria-label": "Framework frames"
            })
            .children(others.map(({ text }) => text).join("\n"))
        )
      )
  )
}
