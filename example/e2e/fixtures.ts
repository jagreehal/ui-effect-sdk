// The composition root of the drift suites: every test fails on an unexpected
// console error or page error, and `inSync` retries a drift check until the
// Model and the elements agree, rather than sleeping.
import { expect, test as base } from "@playwright/test"

export { expect }

/**
 * A known upstream error a test expects: the errors it matches are allowed,
 * and it must happen at least once, so a fix upstream shows up as a failure.
 */
export interface KnownError {
  readonly pattern: RegExp
  readonly reason: string
  /** False where the error hasn't been measured, so it's allowed but not required. */
  readonly required?: boolean
}

interface ErrorCollector {
  readonly errors: ReadonlyArray<string>
  /** Allows only errors matching `known.pattern`, and requires one. */
  readonly expect: (known: KnownError) => void
}

export const test = base.extend<{ errorCollector: ErrorCollector }>({
  errorCollector: [
    async ({ page }, use) => {
      const errors: Array<string> = []
      const known: Array<KnownError> = []

      page.on(
        "pageerror",
        (error) => errors.push(`pageerror: ${error.message}`)
      )
      page.on("console", (message) => {
        // Effect logs a failed view or command as "ERROR (#12)", at any level.
        if (
          message.type() === "error" ||
          /(?:ERROR|FATAL)(?:%c)? \(#\d+\)/.test(message.text())
        ) {
          errors.push(`console.${message.type()}: ${message.text()}`)
        }
      })

      await use({ errors, expect: (k) => known.push(k) })

      const unexpected = errors.filter((error) =>
        !known.some((k) => k.pattern.test(error))
      )

      expect(
        unexpected,
        `Unexpected browser errors:\n${unexpected.join("\n")}`
      ).toEqual([])

      for (const k of known.filter((k) => k.required !== false)) {
        expect(
          errors.some((error) => k.pattern.test(error)),
          `Known error no longer happens, remove it: ${k.reason}`
        ).toBe(true)
      }
    },
    { auto: true }
  ]
})

/** Runs `assertions` as one named step, retrying until they hold. */
export const inSync = (
  step: string,
  assertions: () => Promise<void>
): Promise<void> =>
  test.step(step, () => expect(assertions).toPass({ timeout: 5000 }))

/** Records something a test observed but doesn't assert, in the report. */
export const note = (description: string): void => {
  test.info().annotations.push({ type: "note", description })
}
