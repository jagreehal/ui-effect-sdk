import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { Story } from "effect/ui/testing"
import { Message, ProjectTeam } from "./ProjectTeam.ts"

describe("ProjectTeam update", () => {
  it.effect("assigns and removes people", () =>
    Effect.gen(function*() {
      const story = yield* Story.make(ProjectTeam, {})

      story.send(Message.RequestedTeam({
        assigned: ["ada", "grace", "alan", "barbara"],
        source: "mouse"
      }))
      assert.deepStrictEqual(story.model, {
        assigned: ["ada", "grace", "alan", "barbara"],
        refused: false,
        status: "Assigned Alan Turing and Barbara Liskov."
      })

      story.send(Message.RequestedTeam({
        assigned: ["ada", "alan", "barbara"],
        source: "keyboard"
      }))
      assert.deepStrictEqual(story.model, {
        assigned: ["ada", "alan", "barbara"],
        refused: false,
        status: "Removed Grace Hopper."
      })
    }))

  it.effect("refuses a fifth person, and moves nobody", () =>
    Effect.gen(function*() {
      const story = yield* Story.make(ProjectTeam, {})

      story.send(Message.RequestedTeam({
        assigned: ["ada", "grace", "alan", "barbara", "edsger"],
        source: "mouse"
      }))
      assert.deepStrictEqual(story.model, {
        assigned: ["ada", "grace"],
        refused: true,
        status:
          "Nobody moved: at most 4 people can be assigned, and this would make 5."
      })
    }))

  it.effect("refuses to remove the owner, even in a swap", () =>
    Effect.gen(function*() {
      const story = yield* Story.make(ProjectTeam, {})

      story.send(Message.RequestedTeam({
        assigned: ["grace", "alan"],
        source: "agent"
      }))
      assert.deepStrictEqual(story.model, {
        assigned: ["ada", "grace"],
        refused: true,
        status:
          "Refused the agent's move: Ada Lovelace is the owner and can't be removed."
      })
    }))

  it.effect("counts a repeated person once", () =>
    Effect.gen(function*() {
      const story = yield* Story.make(ProjectTeam, {})

      story.send(Message.RequestedTeam({
        assigned: ["ada", "grace", "alan", "alan", "alan"],
        source: "agent"
      }))
      assert.deepStrictEqual(story.model.assigned, ["ada", "grace", "alan"])
    }))

  it.effect("clears an old refusal when nobody needs to move", () =>
    Effect.gen(function*() {
      const story = yield* Story.make(ProjectTeam, {})

      story.send(Message.RequestedTeam({ assigned: [], source: "mouse" }))
      assert.isTrue(story.model.refused)

      story.send(
        Message.RequestedTeam({ assigned: ["ada", "grace"], source: "agent" })
      )
      assert.isFalse(story.model.refused)
    }))
})
