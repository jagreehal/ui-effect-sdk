import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, MinusIcon, XIcon } from "@/registry/new-york/lib/icons"
import {
  FileCodeIcon,
  FlaskConicalIcon
} from "@/registry/new-york/lib/more-icons"
import { CodeBlock, CodeBlockContent } from "@/registry/new-york/ui/code-block"
import {
  Trace,
  TraceFold,
  TraceLine,
  TraceTitle
} from "@/registry/new-york/ui/trace"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

export type TestResult =
  | { readonly name: string; readonly result: "passed" | "skipped" }
  | { readonly name: string; readonly result: "failed"; readonly error: string }

export interface TestSuite {
  readonly file: string
  readonly tests: ReadonlyArray<TestResult>
}

const failures = (tests: ReadonlyArray<TestResult>) =>
  tests.filter(({ result }) => result === "failed").length

const counted = (tests: ReadonlyArray<TestResult>) => {
  const failed = failures(tests)
  const total = `${tests.length} ${tests.length === 1 ? "test" : "tests"}`

  return failed === 0 ? total : `${total}, ${failed} failed`
}

/**
 * A finished test run, inside a `Trace`: the counts, opening onto each file,
 * its tests and what failed. Each line that opens has an id: `run`, the file,
 * or `file > test`. You hold which are open:
 *
 * `TestResults(h, { suites, isOpen: (id) => model.open.includes(id), onToggle: (id, open) => Message.ToggledLine({ id, open }) })`
 */
export const TestResults = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly suites: ReadonlyArray<TestSuite>
    readonly isOpen: (id: string) => boolean
    readonly onToggle: (id: string, open: boolean) => Msg
  }
) => {
  const { isOpen, onToggle, suites } = options
  const all = suites.flatMap(({ tests }) => tests)

  const fold = (
    id: string,
    line: View.Content<Msg>,
    ...content: View.Children<Msg, never>
  ) =>
    TraceFold(
      h,
      { line, open: isOpen(id), onToggle: (open) => onToggle(id, open) },
      Trace(h).children(...content)
    ).key(id)

  const testLine = (file: string, test: TestResult) => {
    if (test.result === "failed") {
      return fold(
        `${file} > ${test.name}`,
        TraceLine(h, { status: "error" }).children(
          Icon(h, XIcon),
          TraceTitle(h).children(`Failed ${test.name}`)
        ),
        CodeBlock(h, { size: "sm" }).children(
          CodeBlockContent(h, {
            text: test.error,
            label: `Error of ${test.name}`,
            highlight: false,
            wrap: true
          })
        )
      )
    }

    const skipped = test.result === "skipped"

    return TraceLine(h, { status: skipped ? "pending" : "done" })
      .key(test.name)
      .children(
        Icon(h, skipped ? MinusIcon : CheckIcon),
        TraceTitle(h).children(
          skipped ? `Skipped ${test.name}` : test.name
        )
      )
  }

  return fold(
    "run",
    TraceLine(h, { status: failures(all) > 0 ? "error" : "done" }).children(
      Icon(h, FlaskConicalIcon),
      TraceTitle(h).children(`Ran ${counted(all)}`)
    ),
    ...suites.map(({ file, tests }) =>
      fold(
        file,
        TraceLine(h, { status: failures(tests) > 0 ? "error" : "done" })
          .children(
            Icon(h, FileCodeIcon),
            TraceTitle(h).children(`${file}, ${counted(tests)}`)
          ),
        ...tests.map((test) => testLine(file, test))
      )
    )
  )
}
