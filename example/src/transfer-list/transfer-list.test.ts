import { checkServer } from "@ui-sdk/core/testing"
import { expect, test } from "vitest"
import { transferList } from "./transfer-list.ts"

test("renders named listboxes and one tab stop each on the server", () => {
  const html = checkServer(
    transferList,
    { value: ["b"] },
    `<root aria-label="Team">
      <available-label>Available</available-label>
      <available>
        <available-option value="a">A</available-option>
        <available-option value="c">C</available-option>
      </available>
      <assign>Assign</assign>
      <assigned-label>Assigned</assigned-label>
      <assigned><assigned-option value="b">B</assigned-option></assigned>
    </root>`
  )

  expect(html.match(/role="listbox"/g)).toHaveLength(2)
  expect(html.match(/tabindex="0"/g)).toHaveLength(2)
  expect(html.match(/tabindex="-1"/g)).toHaveLength(1)
  expect(html).toContain(`aria-disabled="true"`)
})
