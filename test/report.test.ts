import { assert, describe, it } from "@effect/vitest"
import type { Element } from "../scripts/manifest.ts"
import { compare, snapshot, unacknowledged } from "../scripts/report.ts"

const element = (
  tag: string,
  events: ReadonlyArray<readonly [string, string]>,
  native?: string
): Element => ({
  tag,
  name: tag,
  native,
  keys: [],
  declaration: {
    tagName: tag,
    members: events.map(([name]) => ({ kind: "field", name })),
    events: events.map(([name, type]) => ({
      name: `${name.toLowerCase()}change`,
      type: { text: `UiChangeEvent<${type}, R>` }
    }))
  }
})

const before = snapshot(
  "1",
  new Map([
    ["select", [
      element("ui-select", [["value", "string"], ["open", "boolean"]])
    ]],
    ["gone", [element("ui-gone", [["value", "string"]])]]
  ])
)

const after = snapshot(
  "2",
  new Map([
    ["select", [
      element("ui-select", [["value", "Choice"], ["query", "string"]])
    ]],
    ["input", [element("ui-input", [["value", "string"]], "input")]]
  ])
)

describe("snapshot", () => {
  it("records each key's type and how the bindings treat it", () => {
    assert.deepStrictEqual(after.keys, {
      "ui-select.value": { type: "Choice", kind: "decoded" },
      "ui-select.query": { type: "string", kind: "kept" },
      "ui-input.value": { type: "string", kind: "text" }
    })
  })
})

describe("compare", () => {
  const report = compare(before, after, {})

  it("lists entries, elements and keys added and removed", () => {
    assert.deepStrictEqual(report.addedEntries, ["input"])
    assert.deepStrictEqual(report.removedEntries, ["gone"])
    assert.deepStrictEqual(report.addedElements, ["ui-input"])
    assert.deepStrictEqual(report.removedElements, ["ui-gone"])
    assert.deepStrictEqual(report.addedKeys, [
      "ui-input.value",
      "ui-select.query"
    ])
    assert.deepStrictEqual(report.removedKeys, [
      "ui-gone.value",
      "ui-select.open"
    ])
  })

  it("reports a typed key that became decoded", () => {
    assert.deepStrictEqual(report.changedKeys, [
      "ui-select.value: string (typed) → Choice (decoded)"
    ])
  })

  it("flags new keys ui-sdk keeps and new text fields", () => {
    assert.deepStrictEqual(report.newExceptions, [
      "ui-input.value (text field)",
      "ui-select.query (kept by ui-sdk)"
    ])
  })

  it("fails a decoded key until it's acknowledged with its current type", () => {
    assert.deepStrictEqual(unacknowledged(report), ["ui-select.value: Choice"])
    assert.deepStrictEqual(
      unacknowledged(compare(before, after, { "ui-select.value": "Other" })),
      ["ui-select.value: Choice"]
    )
    assert.deepStrictEqual(
      unacknowledged(compare(before, after, { "ui-select.value": "Choice" })),
      []
    )
  })

  it("reports nothing changed against itself", () => {
    const same = compare(after, after, { "ui-select.value": "Choice" })

    assert.deepStrictEqual(
      [same.addedKeys, same.removedKeys, same.changedKeys, same.newExceptions],
      [[], [], [], []]
    )
  })
})
