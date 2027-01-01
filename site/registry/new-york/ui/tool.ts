import { Icon } from "@/registry/new-york/lib/icon"
import { TerminalIcon } from "@/registry/new-york/lib/icons"
import { CodeBlock, CodeBlockContent } from "@/registry/new-york/ui/code-block"
import type { TraceStatus } from "@/registry/new-york/ui/trace"
import { TraceFold, TraceLine, TraceTitle } from "@/registry/new-york/ui/trace"
import type { Html } from "effect/ui/html"

export type ToolState = "running" | "done" | "failed" | "denied"

// Color alone doesn't reach everyone, so the title says the state too.
const looks: Record<
  ToolState,
  { readonly verb: string; readonly status: TraceStatus }
> = {
  running: { verb: "Running", status: "running" },
  done: { verb: "Ran", status: "done" },
  failed: { verb: "Failed to run", status: "error" },
  denied: { verb: "Denied", status: "done" }
}

/**
 * One tool call, inside a `Trace`. With `output` it opens; while it runs, or
 * with nothing to show, it's a plain line:
 *
 * `Tool(h, { state: "done", command: "node --version", output: "v24.1.0", open: model.open, onToggle: (open) => Message.ToggledCall({ open }) })`
 */
export const Tool = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly state: ToolState
    readonly command: string
    readonly output?: string | undefined
    readonly open: boolean
    readonly onToggle: (open: boolean) => Msg
  }
) => {
  const { command, output, state } = options
  const { status, verb } = looks[state]

  const line = TraceLine(h, { status }).children(
    Icon(h, TerminalIcon),
    TraceTitle(h).children(`${verb} ${command}`)
  )

  if (
    output === undefined || output === "" || state === "running" ||
    state === "denied"
  ) {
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
        wrap: true,
        class: "max-h-64"
      })
    )
  )
}
