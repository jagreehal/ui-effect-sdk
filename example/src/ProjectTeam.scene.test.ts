import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import { ProjectTeam } from "./ProjectTeam.ts"
import { TransferList } from "./transfer-list/TransferList.ts"

const team = Locator.attr("aria-label", "Project team")
const status = Locator.tag("transfer-list-status")

describe("ProjectTeam", () => {
  it.effect("moves a person's option to the other list", () =>
    Effect.gen(function*() {
      const scene = yield* HtmlScene.make(ProjectTeam, {})

      scene.fireElement(TransferList, team, "valuechange", {
        value: ["ada", "grace", "alan"],
        reason: "move-press",
        source: "mouse"
      })
      scene.expectDefaultPrevented()
      assert.deepStrictEqual(scene.get(team).props?.value, [
        "ada",
        "grace",
        "alan"
      ])
      scene.expect(Locator.tag("transfer-list-available-option")).toHaveCount(4)
      scene.expect(Locator.tag("transfer-list-assigned-option")).toHaveCount(3)
      scene.expect(Locator.tag("transfer-list-assigned")).toHaveText(
        /Alan Turing/
      )
      scene.expect(Locator.testId("count")).toHaveText("3 of 4 assigned")
      scene.expect(status).toHaveText("Assigned Alan Turing.")
    }))

  it.effect("keeps the Model's value when it refuses, and says why", () =>
    Effect.gen(function*() {
      const scene = yield* HtmlScene.make(ProjectTeam, {})

      scene.fireElement(TransferList, team, "valuechange", {
        value: ["grace"],
        reason: "imperative",
        source: "agent"
      })
      scene.expectDefaultPrevented()
      assert.deepStrictEqual(scene.get(team).props?.value, ["ada", "grace"])
      assert.isTrue(scene.get(status).props?.refused)
      scene.expect(status).toHaveText(
        "Refused the agent's move: Ada Lovelace is the owner and can't be removed."
      )
    }))
})
