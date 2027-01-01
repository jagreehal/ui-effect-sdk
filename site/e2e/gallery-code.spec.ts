// What the code components work out from plain text, without a page.
import { expect, test } from "@playwright/test"
import { tokenize } from "../registry/new-york/ui/code-block.ts"
import { editFor } from "../registry/new-york/ui/code-editor.ts"

/** The text after an edit, with its selection between brackets. */
const edited = (
  text: string,
  [start, end]: readonly [number, number],
  key: "indent" | "outdent" | "enter"
) => {
  const edit = editFor(text, { start, end }, key)

  if (edit === undefined) {
    return undefined
  }

  const next = text.slice(0, edit.from) + edit.text + text.slice(edit.to)

  return `${next.slice(0, edit.start)}[${next.slice(edit.start, edit.end)}]${
    next.slice(edit.end)
  }`
}

test("Tab indents to the next stop, or every selected line", () => {
  expect(edited("ab", [1, 1], "indent")).toBe("a []b")
  expect(edited("ab", [2, 2], "indent")).toBe("ab  []")
  expect(edited("a\nb\nc", [0, 3], "indent")).toBe("  [a\n  b]\nc")
  // The selection only reaches the start of "b".
  expect(edited("a\nb", [0, 2], "indent")).toBe("  [a\n]b")
})

test("Shift+Tab outdents, and leaves flush lines alone", () => {
  expect(edited("  a\n\tb", [0, 6], "outdent")).toBe("[a\nb]")
  expect(edited("  a\n    b", [1, 4], "outdent")).toBe("[a\n]    b")
  expect(edited("a", [1, 1], "outdent")).toBeUndefined()
})

test("Enter keeps the indent, and goes deeper after a bracket", () => {
  expect(edited("  a", [3, 3], "enter")).toBe("  a\n  []")
  expect(edited("  f(", [4, 4], "enter")).toBe("  f(\n    []")
})

test("a line's runs keep its text and take their kinds", () => {
  const line = "const n = run(\"for\", 2) // if"

  expect(tokenize(line).map(([text]) => text).join("")).toBe(line)
  expect(tokenize(line).filter(([, kind]) => kind !== "plain")).toEqual([
    ["const", "keyword"],
    ["run", "name"],
    ["\"for\"", "string"],
    ["2", "number"],
    ["// if", "comment"]
  ])
  expect(tokenize("if (a)")[0]).toEqual(["if", "keyword"])
  // A property and markup's text are plain, whatever the word.
  expect(tokenize("type: a").every(([, kind]) => kind === "plain")).toBe(true)
  expect(tokenize("<p>for</p>")).not.toContainEqual(["for", "keyword"])
})
