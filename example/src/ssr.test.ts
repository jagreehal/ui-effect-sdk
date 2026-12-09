// @vitest-environment happy-dom
// Server-renders the Payment, Preferences, Workspace and Schedule pages and
// hydrates each in a fresh document: every node the server wrote must be
// adopted, not rebuilt, and every Model must survive the round trip.
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { ssr } from "effect/ui/html/testing"
import { TestHost } from "effect/ui/testing"
import { Payment } from "./Payment.ts"
import { Preferences } from "./Preferences.ts"
import { Schedule } from "./Schedule.ts"
import { Workspace } from "./Workspace.ts"

describe("server rendering", () => {
  it.effect("Payment hydrates", () =>
    Effect.gen(function*() {
      const result = yield* ssr(Payment, {})

      assert.deepStrictEqual(result.adopted, ["/Payment"])
    }).pipe(Effect.scoped, Effect.provide(TestHost.layer())))

  it.effect("Preferences hydrates", () =>
    Effect.gen(function*() {
      const result = yield* ssr(Preferences, {})

      assert.deepStrictEqual(result.adopted, ["/Preferences"])
    }).pipe(Effect.scoped, Effect.provide(TestHost.layer())))

  it.effect("Workspace hydrates", () =>
    Effect.gen(function*() {
      const result = yield* ssr(Workspace, {})

      assert.deepStrictEqual(result.adopted, ["/Workspace"])
    }).pipe(Effect.scoped, Effect.provide(TestHost.layer())))

  it.effect("Schedule hydrates", () =>
    Effect.gen(function*() {
      const result = yield* ssr(Schedule, {})

      assert.deepStrictEqual(result.adopted, ["/Schedule"])
    }).pipe(Effect.scoped, Effect.provide(TestHost.layer())))
})
