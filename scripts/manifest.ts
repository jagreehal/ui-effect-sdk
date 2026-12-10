// What the generator reads from @ui-sdk/web's custom-elements.json, as pure
// functions, so scripts/manifest.test.ts can check them without the package.
import { Schema } from "effect"

export const ManifestMember = Schema.Struct({
  kind: Schema.String,
  name: Schema.String,
  readonly: Schema.optional(Schema.Boolean)
})

export const ManifestEvent = Schema.Struct({
  name: Schema.String,
  type: Schema.optional(Schema.Struct({ text: Schema.String })),
  description: Schema.optional(Schema.String)
})

export const ManifestAttribute = Schema.Struct({
  name: Schema.String,
  type: Schema.optional(Schema.Struct({ text: Schema.String })),
  default: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  fieldName: Schema.optional(Schema.String)
})

export const Declaration = Schema.Struct({
  tagName: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  members: Schema.optional(Schema.Array(ManifestMember)),
  attributes: Schema.optional(Schema.Array(ManifestAttribute)),
  events: Schema.optional(Schema.Array(ManifestEvent))
})

export const Manifest = Schema.Struct({
  modules: Schema.Array(
    Schema.Struct({
      path: Schema.String,
      declarations: Schema.optional(Schema.Array(Declaration))
    })
  )
})

export type ManifestEvent = typeof ManifestEvent.Type

export type Declaration = typeof Declaration.Type

// The value types ui-sdk's change events carry, as Schemas. Anything else is
// untyped, and its combinator takes a Schema to decode it.
const values = new Map([
  ["boolean", "Schema.Boolean"],
  ["string", "Schema.String"],
  ["number", "Schema.Finite"],
  ["string[]", "Schema.Array(Schema.String)"],
  ["number[]", "Schema.Array(Schema.Finite)"],
  ["string | null", "Schema.NullOr(Schema.String)"],
  ["number | null", "Schema.NullOr(Schema.Finite)"],
  [
    "boolean | \"indeterminate\"",
    "Schema.Union([Schema.Boolean, Schema.Literal(\"indeterminate\")])"
  ],
  [
    "number | number[]",
    "Schema.Union([Schema.Finite, Schema.Array(Schema.Finite)])"
  ],
  [
    "string | string[] | null",
    "Schema.Union([Schema.String, Schema.Array(Schema.String), Schema.Null])"
  ]
])

/** The Schema source for a value type, or undefined when it's untyped. */
export const valueSchema = (type: string): string | undefined =>
  values.get(type)

const opening = new Set(["<", "(", "{", "["])
const closing = new Set([">", ")", "}", "]"])

// The text before the first top-level comma: `number | number[]` of `number | number[], Details`.
const firstArgument = (args: string): string | undefined => {
  let depth = 0

  // Type text is ASCII, so indexing by UTF-16 unit is safe.
  for (let i = 0; i < args.length; i++) {
    const c = args.charAt(i)

    if (c === "," && depth === 0) {
      return args.slice(0, i).trim().replaceAll(/\s+/g, " ")
    }

    if (opening.has(c)) {
      depth++
    } else if (closing.has(c)) {
      depth--
    }
  }

  return undefined
}

/**
 * The value type of a change event: `T` of `UiChangeEvent<T, R>`,
 * `UiDetailedChangeEvent<T, D>` or `CustomEvent<UiChangeDetail<T, D>>`.
 */
export const changeValue = (type: string): string | undefined => {
  const args =
    /^(?:Ui(?:Detailed)?ChangeEvent<|CustomEvent<UiChangeDetail<)(.*?)>{1,2}$/s
      .exec(type.trim())?.[1]

  return args === undefined ? undefined : firstArgument(args)
}

/** Text the person types: ui-sdk keeps it, as it's mid-edit state. */
const typed = new Set(["query"])

/**
 * Keys that name a highlight, not a choice: ui-sdk keeps them, like a list's
 * highlight. A Command's `value` is its highlighted command; `action` reports
 * one being run. Listed from ui-sdk's docs.
 */
const highlights = new Map([["ui-command", new Set(["value"])]])

/**
 * Elements whose value lives in a native control the app renders inside them. Listed from ui-sdk's docs.
 */
export const textFields = new Map([
  ["ui-input", "input"],
  ["ui-password-input", "input"],
  ["ui-textarea", "textarea"]
])

/**
 * Elements that take text in a native `input` inside one of their parts, so they
 * also get a `text` binding, which keeps the caret.
 */
export const nestedTextFields = new Set(["ui-autocomplete"])

/** Whether ui-sdk keeps a key: text being typed, or a highlight. */
export const leftToUiSdk = (
  tag: string | undefined,
  property: string
): boolean =>
  typed.has(property) || (highlights.get(tag ?? "")?.has(property) ?? false)

/** A key ui-sdk lets an app control: a writable property with a change event. */
export interface Key {
  readonly property: string
  readonly event: string
  readonly type: string
}

/** The keys of an element an app can control, `value` and `checked` among them. */
export const controllableKeys = (
  declaration: Declaration
): ReadonlyArray<Key> =>
  changeKeys(declaration).filter((key) =>
    !leftToUiSdk(declaration.tagName, key.property)
  )

/** Every writable property with a change event, including the ones ui-sdk keeps. */
export const changeKeys = (
  declaration: Declaration
): ReadonlyArray<Key> => {
  const writable = new Map(
    (declaration.members ?? [])
      .filter((member) => member.kind === "field" && member.readonly !== true)
      .map((member) => [member.name.toLowerCase(), member.name])
  )

  return (declaration.events ?? []).flatMap((event) => {
    const type = changeValue(event.type?.text ?? "")
    const property = writable.get(event.name.replace(/change$/, ""))

    return type === undefined || property === undefined ||
        !event.name.endsWith("change")
      ? []
      : [{ property, event: event.name, type }]
  })
}

/** An element the generator binds, with the keys the Model controls. */
export interface Element {
  readonly tag: string
  readonly name: string
  readonly declaration: Declaration
  readonly keys: ReadonlyArray<Key>
  /** The native control a text field's value lives in. */
  readonly native: string | undefined
}

/** Each entry's elements, keyed by the module's file name, in manifest order. */
export const elementsByEntry = (
  manifest: typeof Manifest.Type
): Map<string, Array<Element>> => {
  const byEntry = new Map<string, Array<Element>>()

  for (const mod of manifest.modules) {
    const entry = mod.path.replace(/^.*\//, "").replace(/\.js$/, "")

    const elements = (mod.declarations ?? []).flatMap((declaration) =>
      declaration.tagName === undefined
        ? []
        : [{
          tag: declaration.tagName,
          name: pascal(declaration.tagName),
          declaration,
          // A text field's value is written to its native control, not the element.
          keys: controllableKeys(declaration).filter((key) =>
            !(textFields.has(declaration.tagName ?? "") &&
              key.property === "value")
          ),
          native: textFields.get(declaration.tagName)
        }]
    )

    if (elements.length > 0) {
      byEntry.set(entry, [...(byEntry.get(entry) ?? []), ...elements])
    }
  }

  return byEntry
}

/** `ui-select-trigger` → `SelectTrigger`. */
export const pascal = (tag: string): string =>
  tag.replace(/^ui-/, "").split("-").map((word) =>
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join("")
