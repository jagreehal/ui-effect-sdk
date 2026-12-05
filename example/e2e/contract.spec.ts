// The contract suite: every key the Model controls, read from ui-sdk's
// manifest the way scripts/generate.ts reads it. For each key, an agent (and,
// where a case gives one, a person) asks for a change while `update` refuses,
// accepts or rewrites it; the element and the agent's next snapshot must show
// the Model's value each time. contract-cases.ts holds the markup and values.
import type { Page } from "@playwright/test"
import type { createAgent } from "@ui-sdk/web/agent"
import assert from "node:assert/strict"
import { byEntry } from "../../scripts/elements.ts"
import type { Mount } from "../src/contract-main.ts"
import type { ElementCase, KeyCase } from "./contract-cases.ts"
import { cases, notInSnapshot } from "./contract-cases.ts"
import { inSync, note, test } from "./fixtures.ts"

declare global {
  // contract-main.ts puts the harness and ui-sdk's agent bridge here.
  var agent: ReturnType<typeof createAgent>

  var contract: {
    mount(config: Mount): void
    read(tag: string, key: string): {
      readonly model: {
        readonly value: unknown
        readonly requested: unknown
        readonly changes: number
      }
      readonly element: unknown
      readonly native: string | undefined
    }
    snapshot(
      label: string,
      key: string
    ): { readonly shown: boolean; readonly value: unknown }
  }
}

/** Every key the Model controls: the generated combinators, and each text field's value. */
const contractKeys = [...byEntry].flatMap(([entry, elements]) =>
  elements.flatMap((el) => [
    ...el.keys.map((key) => ({ entry, tag: el.tag, key: key.property })),
    ...(el.native === undefined ? [] : [{ entry, tag: el.tag, key: "value" }])
  ])
)

const allCases = new Map<string, ElementCase>(Object.entries(cases))

type Mode = "refuse" | "accept" | "rewrite"

interface Run {
  readonly page: Page
  readonly tag: string
  readonly key: string
  readonly element: ElementCase
  readonly c: KeyCase
}

// The element, its native control and the agent's snapshot show the Model.
const showsModel = async ({ element, key, page, tag }: Run, step: string) => {
  const state = await page.evaluate(
    ([t, k]) => globalThis.contract.read(t, k),
    [tag, key] as const
  )

  const { value } = state.model

  if (state.native !== undefined && key === "value") {
    assert.equal(state.native, value, `${step}: native control drifted`)
  } else {
    assert.deepEqual(state.element, value, `${step}: element drifted`)
  }

  const seen = await page.evaluate(
    ([label, k]) => globalThis.contract.snapshot(label, k),
    [element.label, key] as const
  )

  if (seen.shown && seen.value !== "[redacted]") {
    // The snapshot writes some numbers as text, like a Rating's "3".
    const shown = Number.isFinite(value) ? Number(seen.value) : seen.value

    assert.deepEqual(shown, value, `${step}: agent snapshot drifted`)
  }

  return { state, snapshot: seen.shown }
}

const ask = async (
  { c, element, key, page }: Run,
  path: "agent" | "person"
) => {
  await c.before?.(page)

  if (path === "person") {
    await c.person?.(page)

    return
  }

  const step = c.act ?? {
    action: `set${key.charAt(0).toUpperCase()}${key.slice(1)}`,
    args: [c.request]
  }

  const result = await page.evaluate(
    ({ action, args, label }) =>
      globalThis.agent.act({
        steps: [{ ref: label, action, args: [...args] }]
      }),
    { ...step, label: element.label }
  )

  note(`act: ${JSON.stringify(result).slice(0, 300)}`)
}

const run = async (r: Run, mode: Mode, path: "agent" | "person") => {
  const { c, element, key, page, tag } = r

  await page.goto("/contract.html")
  await page.waitForFunction(() => "contract" in globalThis)
  await page.evaluate(
    (config) => globalThis.contract.mount(config),
    {
      tag,
      key,
      html: c.html ?? element.html,
      initial: c.initial,
      rewrite: c.rewrite,
      mode,
      props: element.props
    } satisfies Mount
  )
  await page.locator(tag).first().waitFor({ state: "attached" })

  await inSync("initial", async () => {
    const { state } = await showsModel(r, "initial")

    assert.deepEqual(state.model.value, c.initial, "initial: Model")
  })

  await ask(r, path)

  const seen = { snapshot: false, value: c.initial }

  await inSync(`${path} asks, update ${mode}s`, async () => {
    const shown = await showsModel(r, mode)
    const { model } = shown.state

    seen.snapshot = shown.snapshot
    seen.value = model.value
    assert.ok(model.changes > 0, "no change reached update")

    if (path === "agent") {
      assert.deepEqual(model.requested, c.request, "agent's request")
    }

    const want = {
      refuse: c.initial,
      accept: model.requested,
      rewrite: c.rewrite
    }

    assert.deepEqual(model.value, want[mode], "Model")
  })

  const omitted = notInSnapshot.get(`${tag} ${key}`)

  const expected = omitted === undefined
    ? true
    : omitted.shownAt === seen.value

  assert.equal(
    seen.snapshot,
    expected,
    expected
      ? `the agent's snapshot no longer shows ${key}`
      : `the agent's snapshot now shows ${key}: update notInSnapshot`
  )

  if (omitted !== undefined) {
    note(`snapshot: ${omitted.reason}`)
  }
}

for (const { key, tag } of contractKeys) {
  test.describe(`<${tag}> ${key}`, () => {
    const element = allCases.get(tag)

    const c = element === undefined
      ? undefined
      : new Map<string, KeyCase>(Object.entries(element.keys)).get(key)

    if (element === undefined || c === undefined) {
      test("has a case", () => {
        assert.fail(`add <${tag}> ${key} to example/e2e/contract-cases.ts`)
      })

      return
    }

    const modes: ReadonlyArray<Mode> = "rewrite" in c
      ? ["refuse", "accept", "rewrite"]
      : ["refuse", "accept"]

    for (const mode of modes) {
      for (const path of ["agent", "person"] as const) {
        if (path === "person" && c.person === undefined) {
          continue
        }

        test(`${path}, update ${mode}s`, async ({ browserName, errorCollector, page }) => {
          const fixme = c.fixme?.[path]

          test.fixme(fixme !== undefined, fixme)

          if (browserName === "webkit" && tag === "ui-image-cropper") {
            errorCollector.expect({
              pattern:
                /^pageerror: ResizeObserver loop completed with undelivered notifications\.?$/,
              reason:
                "ui-sdk in WebKit: the Image Cropper's ResizeObserver loop error",
              // Measured on macOS. Elsewhere (CI's Linux) it's allowed until measured.
              required: process.platform === "darwin"
            })
          }

          await run({ page, tag, key, element, c }, mode, path)
        })
      }
    }
  })
}
