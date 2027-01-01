import { Icon } from "@/registry/new-york/lib/icon"
import { TerminalIcon } from "@/registry/new-york/lib/icons"
import { CodeBlock, CodeBlockContent } from "@/registry/new-york/ui/code-block"
import { TraceFold, TraceLine, TraceTitle } from "@/registry/new-york/ui/trace"
import { Effect, Schema, Stream } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"
import { HtmlMount } from "effect/ui/html"

// Keeps the newest line in view, until the reader scrolls up.
const FollowOutput = Mount.make(
  "Terminal.FollowOutput",
  { args: { text: Schema.String } },
  (node: HTMLElement, _args, changes) => {
    let end = 0

    // The size changes when folded output is shown.
    return Stream.runForEach(
      Stream.merge(changes, HtmlMount.size(node)),
      () =>
        Effect.sync(() => {
          // Folded away, there's nothing to measure.
          if (node.clientHeight === 0) {
            return
          }

          // Where the end was before this text: at it, or a few pixels short.
          if (node.scrollTop >= end - 8) {
            node.scrollTop = node.scrollHeight
          }

          end = node.scrollHeight - node.clientHeight
        })
    ).pipe(Effect.as(Component.noop))
  }
)

const lookOf = (command: string, exitCode: number | undefined) => {
  if (exitCode === undefined) {
    return { status: "running", title: `Running ${command}` } as const
  }

  return exitCode === 0
    ? { status: "done", title: `Ran ${command}` } as const
    : {
      status: "error",
      title: `${command} exited with code ${exitCode}`
    } as const
}

/**
 * A shell command whose output streams in, inside a `Trace`. It's running
 * until it has an `exitCode`, and a plain line until it has output:
 *
 * `Terminal(h, { command: "pnpm test", output: model.output, exitCode: model.exitCode, open: model.open, onToggle: (open) => Message.ToggledOutput({ open }) })`
 */
export const Terminal = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly command: string
    readonly output: string
    readonly exitCode?: number | undefined
    readonly open: boolean
    readonly onToggle: (open: boolean) => Msg
  }
) => {
  const { command, exitCode, output } = options

  const { status, title } = lookOf(command, exitCode)

  const line = TraceLine(h, { status }).children(
    Icon(h, TerminalIcon),
    TraceTitle(h).children(title)
  )

  if (output === "") {
    return line
  }

  return TraceFold(
    h,
    { line, open: options.open, onToggle: options.onToggle },
    CodeBlock(h, { size: "sm" }).children(
      CodeBlockContent(h, {
        text: output,
        label: `Output of ${command}`,
        highlight: false,
        class: "max-h-56"
      }).onMount(FollowOutput({ text: output }))
    )
  )
}
