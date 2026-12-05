// The upgrade report `pnpm generate` writes to scripts/upgrade-report.md: what
// changed in ui-sdk's manifest since the last run, read from the snapshot in
// scripts/manifest-snapshot.json, and every key the bindings leave untyped.
import { Schema } from "effect"
import type { Element, Key } from "./manifest.ts"
import { changeKeys, leftToUiSdk, valueSchema } from "./manifest.ts"

/**
 * How the bindings treat a key: typed by its Schema, decoded by the caller's
 * Schema, a text field's native value, or kept by ui-sdk and not bound.
 */
const Kind = Schema.Literals(["typed", "decoded", "text", "kept"])

export type Kind = typeof Kind.Type

/** What the last run saw, in scripts/manifest-snapshot.json. */
export const Snapshot = Schema.Struct({
  version: Schema.String,
  /** Each element's entry. */
  elements: Schema.Record(Schema.String, Schema.String),
  /** `<tag>.<key>`: the manifest's value type and how the bindings treat it. */
  keys: Schema.Record(
    Schema.String,
    Schema.Struct({ type: Schema.String, kind: Kind })
  )
})

export type Snapshot = typeof Snapshot.Type

/** Decoded keys someone has looked at, in scripts/decoded-keys.json: `<tag>.<key>` → the manifest type they saw. */
export const Acknowledged = Schema.Record(Schema.String, Schema.String)

export type Acknowledged = typeof Acknowledged.Type

const kindOf = (el: Element, key: Key): Kind => {
  if (el.native !== undefined && key.property === "value") {
    return "text"
  }

  if (leftToUiSdk(el.tag, key.property)) {
    return "kept"
  }

  return valueSchema(key.type) === undefined ? "decoded" : "typed"
}

export const snapshot = (
  version: string,
  byEntry: ReadonlyMap<string, ReadonlyArray<Element>>
): Snapshot => {
  const elements: Record<string, string> = {}
  const keys: Record<string, { type: string; kind: Kind }> = {}

  for (const [entry, els] of byEntry) {
    for (const el of els) {
      elements[el.tag] = entry

      for (const key of changeKeys(el.declaration)) {
        keys[`${el.tag}.${key.property}`] = {
          type: key.type,
          kind: kindOf(el, key)
        }
      }
    }
  }

  return { version, elements, keys }
}

export interface Report {
  readonly addedEntries: ReadonlyArray<string>
  readonly removedEntries: ReadonlyArray<string>
  readonly addedElements: ReadonlyArray<string>
  readonly removedElements: ReadonlyArray<string>
  readonly addedKeys: ReadonlyArray<string>
  readonly removedKeys: ReadonlyArray<string>
  /** Keys whose type or kind changed: `ui-x.value: string (typed) → Foo (decoded)`. */
  readonly changedKeys: ReadonlyArray<string>
  /** Every decoded key, with its manifest type and whether it's acknowledged. */
  readonly decoded: ReadonlyArray<
    {
      readonly key: string
      readonly type: string
      readonly acknowledged: boolean
    }
  >
  /** Keys new since the last run that ui-sdk keeps, or that are text fields. */
  readonly newExceptions: ReadonlyArray<string>
}

const sorted = <A>(xs: Array<A>, by?: (a: A, b: A) => number): Array<A> => {
  // oxlint-disable-next-line unicorn/no-array-sort -- each caller passes a new array, and toSorted isn't in this project's ES2022 lib
  return xs.sort(by)
}

const describe = (k: { readonly type: string; readonly kind: Kind }) =>
  `${k.type} (${k.kind})`

const isException = (kind: Kind): boolean => kind === "kept" || kind === "text"

const exception = (kind: Kind): string =>
  kind === "kept" ? "kept by ui-sdk" : "text field"

const minus = (a: Iterable<string>, b: Iterable<string>): Array<string> => {
  const drop = new Set(b)

  return sorted([...a].filter((x) => !drop.has(x)))
}

const entriesOf = (s: Snapshot | undefined): Set<string> =>
  new Set(Object.values(s?.elements ?? {}))

export const compare = (
  previous: Snapshot | undefined,
  next: Snapshot,
  acknowledged: Acknowledged
): Report => {
  const before: Readonly<Partial<Snapshot["keys"]>> = previous?.keys ?? {}

  return {
    addedEntries: minus(entriesOf(next), entriesOf(previous)),
    removedEntries: minus(entriesOf(previous), entriesOf(next)),
    addedElements: minus(
      Object.keys(next.elements),
      Object.keys(previous?.elements ?? {})
    ),
    removedElements: minus(
      Object.keys(previous?.elements ?? {}),
      Object.keys(next.elements)
    ),
    addedKeys: minus(Object.keys(next.keys), Object.keys(before)),
    removedKeys: minus(Object.keys(before), Object.keys(next.keys)),
    changedKeys: sorted(
      Object.entries(next.keys).flatMap(([key, now]) => {
        const was = before[key]

        return was === undefined ||
            (was.type === now.type && was.kind === now.kind)
          ? []
          : [`${key}: ${describe(was)} → ${describe(now)}`]
      })
    ),
    decoded: sorted(
      Object.entries(next.keys).flatMap(([key, { kind, type }]) =>
        kind === "decoded"
          ? [{ key, type, acknowledged: acknowledged[key] === type }]
          : []
      ),
      (a, b) => a.key.localeCompare(b.key)
    ),
    newExceptions: sorted(
      Object.entries(next.keys).flatMap(([key, { kind }]) =>
        isException(kind) && before[key]?.kind !== kind
          ? [`${key} (${exception(kind)})`]
          : []
      )
    )
  }
}

/** Decoded keys nobody has acknowledged with their current type. */
export const unacknowledged = (report: Report): ReadonlyArray<string> =>
  report.decoded.flatMap((d) => d.acknowledged ? [] : [`${d.key}: ${d.type}`])

const list = (title: string, items: ReadonlyArray<string>): Array<string> =>
  items.length === 0
    ? []
    : [`${title}:`, "", ...items.map((i) => `- \`${i}\``), ""]

const changesSection = (
  previous: Snapshot | undefined,
  changes: ReadonlyArray<string>
): ReadonlyArray<string> => {
  if (previous === undefined) {
    return [
      "No earlier snapshot to compare with; the next run compares with this one.",
      ""
    ]
  }

  return changes.length === 0 ? ["None.", ""] : changes
}

export const render = (
  report: Report,
  previous: Snapshot | undefined,
  next: Snapshot
): string => {
  const changes = [
    ...list("Entries added", report.addedEntries),
    ...list("Entries removed", report.removedEntries),
    ...list("Elements added", report.addedElements),
    ...list("Elements removed", report.removedElements),
    ...list("Keys added", report.addedKeys),
    ...list("Keys removed", report.removedKeys),
    ...list("Keys whose type or binding changed", report.changedKeys),
    ...list(
      "New keys ui-sdk keeps, or new text fields (check scripts/manifest.ts)",
      report.newExceptions
    )
  ]

  return [
    "# Upgrade report",
    "",
    `<!-- Written by \`pnpm generate\` (scripts/report.ts). Do not edit. -->`,
    "",
    `@ui-sdk/web@${next.version}, compared with the last \`pnpm generate\` (${
      previous === undefined ? "none" : `@ui-sdk/web@${previous.version}`
    }).`,
    "",
    "## Changes",
    "",
    ...changesSection(previous, changes),
    "## Decoded keys",
    "",
    "These keys have a manifest type the generator has no Schema for, so their combinator takes one from the caller. Each must be listed with its type in `scripts/decoded-keys.json`, or `pnpm generate` fails.",
    "",
    "| Key | Manifest type | Acknowledged |",
    "| --- | --- | --- |",
    ...report.decoded.map((d) =>
      `| \`${d.key}\` | \`${d.type.replaceAll("|", String.raw`\|`)}\` | ${
        d.acknowledged ? "yes" : "**no**"
      } |`
    ),
    "",
    "## Exceptions",
    "",
    "Keys with a change event that the bindings don't bind as a plain key: ui-sdk keeps them (`leftToUiSdk` in scripts/manifest.ts), or they're a text field's value, bound through `.text` (`textFields`).",
    "",
    ...sorted(
      Object.entries(next.keys).flatMap(([key, { kind }]) =>
        isException(kind) ? [`- \`${key}\`: ${exception(kind)}`] : []
      )
    ),
    ""
  ].join("\n")
}
