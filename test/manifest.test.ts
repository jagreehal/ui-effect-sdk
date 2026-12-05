import { assert, describe, it } from "@effect/vitest"
import { changeValue, controllableKeys, pascal } from "../scripts/manifest.ts"

describe("changeValue", () => {
  it("reads the value type of each change event form", () => {
    assert.strictEqual(
      changeValue("UiChangeEvent<boolean, TogglePressedChangeReason>"),
      "boolean"
    )
    assert.strictEqual(
      changeValue(
        "UiDetailedChangeEvent< number | number[], SliderValueChangeDetails >"
      ),
      "number | number[]"
    )
    assert.strictEqual(
      changeValue(
        "CustomEvent<UiChangeDetail<boolean, ChangeDetails<MenuCheckedChangeReason>>>"
      ),
      "boolean"
    )
    assert.strictEqual(
      changeValue("UiChangeEvent<Map<string, number>, Reason>"),
      "Map<string, number>"
    )
  })

  it("ignores events that aren't changes", () => {
    assert.strictEqual(changeValue("UiOpenChangeCompleteEvent"), undefined)
    assert.strictEqual(
      changeValue("CustomEvent<DialogDismissAttemptDetails>"),
      undefined
    )
  })
})

describe("controllableKeys", () => {
  it("keeps writable properties with a change event, but not typed text or read-only ones", () => {
    const keys = controllableKeys({
      tagName: "ui-thing",
      members: [
        { kind: "field", name: "value" },
        { kind: "field", name: "snapPoint" },
        { kind: "field", name: "query" },
        { kind: "field", name: "open", readonly: true },
        { kind: "method", name: "focus" }
      ],
      events: [
        { name: "valuechange", type: { text: "UiChangeEvent<string, R>" } },
        {
          name: "snappointchange",
          type: { text: "UiChangeEvent<SnapPoint, R>" }
        },
        { name: "querychange", type: { text: "UiChangeEvent<string, R>" } },
        { name: "openchange", type: { text: "UiChangeEvent<boolean, R>" } },
        {
          name: "openchangecomplete",
          type: { text: "UiOpenChangeCompleteEvent" }
        }
      ]
    })

    assert.deepStrictEqual(keys, [
      { property: "value", event: "valuechange", type: "string" },
      { property: "snapPoint", event: "snappointchange", type: "SnapPoint" }
    ])
  })
})

describe("controllableKeys highlights", () => {
  it("leaves a Command's highlighted value to ui-sdk", () => {
    const keys = controllableKeys({
      tagName: "ui-command",
      members: [
        { kind: "field", name: "value" },
        { kind: "field", name: "pages" }
      ],
      events: [
        {
          name: "valuechange",
          type: { text: "UiDetailedChangeEvent<string | null, D>" }
        },
        { name: "pageschange", type: { text: "UiChangeEvent<string[], R>" } }
      ]
    })

    assert.deepStrictEqual(keys.map((key) => key.property), ["pages"])
  })
})

describe("pascal", () => {
  it("names a part like ui-sdk's React parts", () => {
    assert.strictEqual(pascal("ui-select-trigger"), "SelectTrigger")
  })
})
