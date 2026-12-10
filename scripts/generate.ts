// Generates src/generated/<entry>.ts from @ui-sdk/web's custom-elements.json,
// its public manifest, so upgrading ui-sdk is: bump the version, run `pnpm generate`.
import { Schema } from "effect"
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { byEntry, version } from "./elements.ts"
import type { Element, Key, ManifestEvent } from "./manifest.ts"
import {
  changeValue,
  nestedTextFields,
  pascal,
  textFields,
  valueSchema
} from "./manifest.ts"
import {
  Acknowledged,
  compare,
  render,
  Snapshot,
  snapshot,
  unacknowledged
} from "./report.ts"

const out = join(import.meta.dirname, "..", "src", "generated")

const firstLine = (text: string): string =>
  text.split("\n")[0]?.replaceAll("*/", String.raw`*\/`) ?? ""

const doc = (text: string, indent = ""): string =>
  `${indent}/**\n${indent} * ${
    firstLine(text)
  }\n${indent} *\n${indent} * @stability experimental\n${indent} */`

const isChange = (event: ManifestEvent): boolean =>
  changeValue(event.type?.text ?? "") !== undefined

// One named Schema per typed key, shared by its property, event and combinator.
const schemaName = (el: Element, key: Key): string | undefined =>
  valueSchema(key.type) === undefined
    ? undefined
    : `${el.name}${pascal(key.property)}Schema`

const schemaConsts = (el: Element): ReadonlyArray<string> =>
  el.keys.flatMap((key) => {
    const name = schemaName(el, key)

    return name === undefined
      ? []
      : [`const ${name} = ${valueSchema(key.type)}`]
  })

const eventSchema = (el: Element, event: ManifestEvent): string => {
  const value = changeValue(event.type?.text ?? "")
  const key = el.keys.find((k) => k.event === event.name)
  const named = key === undefined ? undefined : schemaName(el, key)

  return value === undefined
    ? "Schema.Unknown"
    : `change(${named ?? valueSchema(value) ?? "Schema.Unknown"})`
}

// The element's own binding, with a property for each key it can control.
const binding = (el: Element): string => {
  const { declaration, keys, tag } = el

  const events = (declaration.events ?? []).map((event) =>
    `    /** ${firstLine(event.description ?? "")} */\n    ${
      JSON.stringify(event.name)
    }: ${eventSchema(el, event)}`
  )

  const properties = keys.map((key) =>
    `    ${key.property}: ${schemaName(el, key) ?? "Schema.Unknown"}`
  )

  const fields = [
    `  tag: ${JSON.stringify(tag)}`,
    ...(properties.length > 0
      ? [`  properties: {\n${properties.join(",\n")}\n  }`]
      : []),
    ...(events.length > 0 ? [`  events: {\n${events.join(",\n")}\n  }`] : [])
  ]

  return fields.length === 1
    ? `Html.customElement({ tag: ${JSON.stringify(tag)} })`
    : `Html.customElement({\n${fields.join(",\n")}\n})`
}

const combinator = (el: Element, key: Key): string => {
  const { name } = el
  const schema = schemaName(el, key)
  const args = `${JSON.stringify(key.property)}, ${JSON.stringify(key.event)}`

  const body = schema === undefined
    ? `decoded(${args})`
    : `controlled<${JSON.stringify(key.property)}, ${
      JSON.stringify(key.event)
    }, typeof ${schema}.Type>(${args})`

  const what = schema === undefined
    ? `Binds \`${key.property}\` to the Model; \`schema\` decodes what <${name}> sends.`
    : `Binds \`${key.property}\` to the Model: \`${name}(h).pipe(${name}.${key.property}(model.x, (x) => Msg.Changed({ x })))\`.`

  const caret = nestedTextFields.has(el.tag) && key.property === "value"
    ? ` For an \`update\` that can refuse text: it moves the caret to the end after each edit, which \`${name}.text\` doesn't.`
    : ""

  return `${doc(`${what}${caret}`, "  ")}\n  ${key.property}: ${body}`
}

const textMethod = (name: string, native: string): string => `${
  doc(
    `A text field the Model owns, with its own <${native}>: \`${name}.text(h, { input: h.${native}, value, onChange })\`.`,
    "  "
  )
}
  text: <Msg, N extends NativeText<Msg>>(h: Html.H<Msg>, field: TextField<Msg, N>) =>
    ${name}Element(h)
      .on("valuechange", ({ reason, source, value }) => field.onChange(value, { reason, source }))
      .children(field.input.value(field.value), ...(field.children ?? []))`

const nestedTextMethod = (name: string): string => `${
  doc(
    `The text the Model owns, with its own <input>: \`${name}.text(h, { input: h.input, value, onChange, children: (input) => [${name}Input(h)(input), ...] })\`. For an \`update\` that accepts every text: edits aren't canceled, so the caret stays where the person typed and the suggestions open. If \`update\` refuses text, use \`${name}.value\`.`,
    "  "
  )
}
  text: <Msg, N extends NativeText<Msg>>(h: Html.H<Msg>, field: NestedTextField<Msg, N>) =>
    ${name}Element(h)
      .prop("value", field.value)
      .on("valuechange", ({ reason, source, value }) => field.onChange(value, { reason, source }))
      .children(...field.children(field.input.value(field.value)))`

const element = (el: Element): string => {
  const methods = [
    ...el.keys.map((key) => combinator(el, key)),
    ...(el.native === undefined ? [] : [textMethod(el.name, el.native)]),
    ...(nestedTextFields.has(el.tag) ? [nestedTextMethod(el.name)] : [])
  ]

  const consts = schemaConsts(el).map((line) => `${line}\n\n`).join("")

  if (methods.length === 0) {
    return `${consts}${
      doc(el.declaration.description ?? "")
    }\nexport const ${el.name} = ${binding(el)}\n`
  }

  return `${consts}const ${el.name}Element = ${binding(el)}

${doc(el.declaration.description ?? "")}
export const ${el.name} = Object.assign(${el.name}Element, {
${methods.join(",\n\n")}
})
`
}

const header = (
  entry: string,
  elements: ReadonlyArray<Element>
): Array<string> => {
  const any = (test: (el: Element) => boolean) =>
    elements.some((el) => test(el))

  const controlledImports = [
    ...(any((el) => el.keys.some((k) => valueSchema(k.type) !== undefined))
      ? ["controlled"]
      : []),
    ...(any((el) => el.keys.some((k) => valueSchema(k.type) === undefined))
      ? ["decoded"]
      : [])
  ]

  return [
    `// Generated from @ui-sdk/web@${version} custom-elements.json by scripts/generate.ts. Do not edit.`,
    `// Register the elements with \`import "@ui-sdk/web/${entry}"\`.`,
    `import { Html } from "effect/ui/html"`,
    ...(any((el) =>
        (el.declaration.events?.length ?? 0) > 0 || el.keys.length > 0
      )
      ? [`import * as Schema from "effect/Schema"`]
      : []),
    ...(any((el) =>
        (el.declaration.events ?? []).some((event) => isChange(event))
      )
      ? [`import { change } from "../Change.ts"`]
      : []),
    ...(controlledImports.length > 0
      ? [`import { ${controlledImports.join(", ")} } from "../Controlled.ts"`]
      : []),
    ...(any((el) => el.native !== undefined)
      ? [`import type { NativeText, TextField } from "../Controlled.ts"`]
      : []),
    ...(any((el) => nestedTextFields.has(el.tag))
      ? [`import type { NativeText, NestedTextField } from "../Controlled.ts"`]
      : []),
    ``
  ]
}

// The upgrade report: what changed since the last run, and every decoded key.
// An unacknowledged decoded key stops here, before anything is written.
const scriptsDir = import.meta.dirname
const snapshotFile = join(scriptsDir, "manifest-snapshot.json")
const decodedKeysFile = join(scriptsDir, "decoded-keys.json")

const previous = existsSync(snapshotFile)
  ? Schema.decodeUnknownSync(Schema.fromJsonString(Snapshot))(
    readFileSync(snapshotFile, "utf8")
  )
  : undefined

const next = snapshot(version, byEntry)

const report = compare(
  previous,
  next,
  existsSync(decodedKeysFile)
    ? Schema.decodeUnknownSync(Schema.fromJsonString(Acknowledged))(
      readFileSync(decodedKeysFile, "utf8")
    )
    : {}
)

writeFileSync(
  join(scriptsDir, "upgrade-report.md"),
  render(report, previous, next)
)

const missing = unacknowledged(report)

if (missing.length > 0) {
  console.error(
    `These keys are decoded: the generator has no Schema for their manifest type.\nCheck each, then add it with its type to scripts/decoded-keys.json (or add the type to valueSchema in scripts/manifest.ts):\n${
      missing.map((m) => `  ${m}`).join("\n")
    }\nSee scripts/upgrade-report.md.`
  )
  process.exit(1)
}

writeFileSync(snapshotFile, `${JSON.stringify(next, null, 2)}\n`)

rmSync(out, { recursive: true, force: true })

mkdirSync(out, { recursive: true })

for (const [entry, elements] of byEntry) {
  writeFileSync(
    join(out, `${entry}.ts`),
    [...header(entry, elements), ...elements.map((el) => element(el))].join(
      "\n"
    )
  )
}

const keys = [...byEntry.values()].flat().flatMap((el) => el.keys)

console.log(
  `generated ${byEntry.size} entries from @ui-sdk/web@${version}: ${keys.length} controllable keys (${
    keys.filter((k) => valueSchema(k.type) === undefined).length
  } decoded by a Schema), ${textFields.size} text fields`
)

// docs/components/<entry>.md: each entry's bindings, the keys the Model
// controls and its styling hooks, plus an index in docs/components/README.md.
const root = join(import.meta.dirname, "..")
const docsDir = join(root, "docs", "components")
const exampleDir = join(root, "example", "src")

const examples = readdirSync(exampleDir)
  .filter((f) => f.endsWith(".ts") && !f.includes(".test."))
  .map((f) => ({ file: f, text: readFileSync(join(exampleDir, f), "utf8") }))

const isPart = (el: Element): boolean =>
  /(^|\n)Part of `/.test(el.declaration.description ?? "")

const paragraphs = (el: Element): Array<string> =>
  (el.declaration.description ?? "").split("\n\n")

// Parts that wrap a native control put their state attributes on it, found
// in the browser by example/e2e/styling-hooks.spec.ts.
const hookTargets = Schema.decodeUnknownSync(
  Schema.fromJsonString(
    Schema.Record(Schema.String, Schema.Array(Schema.String))
  )
)(readFileSync(join(scriptsDir, "hook-targets.json"), "utf8"))

const webDocs = join(
  dirname(createRequire(import.meta.url).resolve("@ui-sdk/web/package.json")),
  "docs",
  "components"
)

// Each part's data-slot, from ui-sdk's page: "### `<tag>`" then "`[data-slot="…"]`".
const slotsOf = (entry: string): Map<string, string> => {
  const file = join(webDocs, `${entry}.md`)

  return new Map(
    existsSync(file)
      ? [
        ...readFileSync(file, "utf8").matchAll(
          /^### `<([a-z-]+)>`\n`\[data-slot="([^"]+)"\]`/gm
        )
      ].map(([, tag = "", slot = ""]) => [tag, slot])
      : []
  )
}

// The element that carries a part's state attributes: `ui-select-trigger > button`.
const hookElement = (tag: string, slot: string | undefined): string => {
  const names = (hookTargets[tag] ?? ["self"]).map((target) =>
    `\`${target === "self" ? tag : `${tag} > ${target}`}\``
  )

  return `${names.join(" or ")}${
    slot === undefined ? "" : ` (\`[data-slot="${slot}"]\`)`
  }`
}

const firstSentenceOf = (text: string): string => {
  const line = text.split("\n")[0] ?? ""
  const end = line.indexOf(". ")

  return end === -1 ? line : line.slice(0, end + 1)
}

const cell = (text: string): string =>
  markdown(text).replaceAll("|", String.raw`\|`).replaceAll("\n", " ")

// The attributes an app sets with `.attr`, without the keys the Model controls.
const plumbing = new Set(["for", "as-child"])

const attributeRows = (el: Element): Array<string> => {
  const controlled = new Set(
    el.keys.flatMap((key) => [
      key.property,
      `default${key.property.charAt(0).toUpperCase()}${key.property.slice(1)}`
    ])
  )

  return (el.declaration.attributes ?? [])
    .filter((a) =>
      !plumbing.has(a.name) && !controlled.has(a.fieldName ?? "") &&
      !(el.native !== undefined && a.name === "value")
    )
    .map((a, i) =>
      `| ${i === 0 ? `\`<${el.tag}>\`` : ""} | \`${a.name}\` | ${
        a.type === undefined ? "" : `\`${cell(a.type.text)}\``
      } | ${a.default === undefined ? "" : `\`${cell(a.default)}\``} | ${
        cell(firstSentenceOf(a.description ?? ""))
      } |`
    )
}

const hooksOf = (el: Element): string | undefined =>
  paragraphs(el).find((p) => p.startsWith("Styling hooks: "))?.slice(
    "Styling hooks: ".length
  )

// Escapes < and > outside code spans and fences, so descriptions render as text.
const markdown = (text: string): string => {
  let fenced = false

  return text.split("\n").map((line) => {
    if (line.startsWith("```")) {
      fenced = !fenced

      return line
    }

    return fenced
      ? line
      : line.split("`").map((s, i) =>
        i % 2 === 1 ? s : s.replaceAll("<", "&lt;").replaceAll(">", "&gt;")
      ).join("`")
  }).join("\n")
}

// The root's description, without the lines the page already shows.
const rootText = (el: Element): string =>
  markdown(
    paragraphs(el).filter((p) =>
      !p.startsWith("Defined by ") && !p.startsWith("Styling hooks: ") &&
      !p.startsWith("Parts: ")
    ).join("\n\n")
  )

const keyCell = (el: Element): string =>
  [
    ...el.keys.map((key) => {
      const schema = valueSchema(key.type)

      return schema === undefined
        ? `\`${el.name}.${key.property}(schema, …)\``
        : `\`${el.name}.${key.property}\`: \`${
          schema.replaceAll("|", String.raw`\|`)
        }\``
    }),
    ...(el.native === undefined
      ? []
      : [`\`${el.name}.text\`, with a native \`<${el.native}>\``]),
    ...(nestedTextFields.has(el.tag)
      ? [`\`${el.name}.text\`, with a native \`<input>\``]
      : [])
  ].join("<br>")

const titleOf = (entry: string): string =>
  entry.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")

const firstSentence = (el: Element | undefined): string => {
  const line = firstLine(el?.declaration.description ?? "")
  const end = line.indexOf(". ")

  return markdown(end === -1 ? line : line.slice(0, end + 1)).replaceAll(
    "|",
    String.raw`\|`
  )
}

// YAML frontmatter for the docs site; GitHub shows it as a small table.
const frontmatter = (title: string, description: string): Array<string> => [
  "---",
  `title: ${title}`,
  `description: "${
    description.replaceAll(/^"|"$/g, "").replaceAll("\"", "'")
  }"`,
  "---",
  ""
]

const plainSentence = (el: Element | undefined): string => {
  const line = firstLine(el?.declaration.description ?? "")
  const end = line.indexOf(". ")

  return end === -1 ? line : line.slice(0, end + 1)
}

// Effect UI puts a <template>'s children on the element, not in its content.
const templateNote =
  "**In Effect UI:** the children of `h.el(\"template\")` land on the template element, not in its `content`, so ui-sdk never copies them. Render the copies yourself where the element reuses the ones it finds (a Rating's stars: one `RatingItem` per star, each with a `.key`), or leave the template out where the element has a default (a Calendar's `CalendarGrid`)."

// ui-sdk opens or closes these only after a change nothing cancels, and a
// binding cancels every change, so update does it.
const openNotes: ReadonlyMap<string, string> = new Map([
  [
    "autocomplete",
    "**In Effect UI:** bind the text with `Autocomplete.text(h, { input: h.input, value, onChange, children: (input) => [AutocompleteInput(h)(input), ...] })`. The caret stays where someone types, and the suggestions open as they do.\n\nUse `Autocomplete.value` only when `update` refuses some text. Every change waits for `update`, so a refused one leaves no trace, but the caret moves to the end after each edit and typing doesn't open the suggestions. Open them in `update` when the handler's `reason` is `\"input-change\"`."
  ],
  [
    "date-picker",
    "**In Effect UI:** once the Model controls `value`, picking a day doesn't close the calendar by itself. Bind `open` too, and close it in `update`: `DatePicker.value`'s handler gets `reason: \"item-press\"` when someone picks a day, so set `open` to `false` for that reason."
  ]
])

const entryDoc = (entry: string, elements: ReadonlyArray<Element>): string => {
  const usedBy = examples.filter((e) =>
    e.text.includes(`from "ui-effect-sdk/${entry}"`)
  )

  const slots = slotsOf(entry)

  const hooks = elements.flatMap((el) => {
    const h = hooksOf(el)

    return h === undefined
      ? []
      : [`- ${hookElement(el.tag, slots.get(el.tag))}: ${markdown(h)}`]
  })

  const attributes = elements.flatMap((el) => attributeRows(el))

  return [
    ...frontmatter(
      titleOf(entry),
      plainSentence(elements.find((el) => !isPart(el)))
    ),
    `# ${titleOf(entry)}`,
    "",
    `<!-- Generated from @ui-sdk/web@${version} custom-elements.json by scripts/generate.ts. Do not edit. -->`,
    "",
    "```ts",
    `import "@ui-sdk/web/${entry}" // registers the elements`,
    `import { ${
      elements.map((el) => el.name).join(", ")
    } } from "ui-effect-sdk/${entry}"`,
    "```",
    "",
    ...elements.flatMap((el) => isPart(el) ? [] : [rootText(el), ""]),
    ...(elements.some((el) => rootText(el).includes("── template"))
      ? [templateNote, ""]
      : []),
    ...[openNotes.get(entry) ?? []].flat().flatMap((note) => [note, ""]),
    "## Bindings",
    "",
    "| Binding | Element | Controlled by the Model |",
    "| --- | --- | --- |",
    ...elements.map((el) =>
      `| \`${el.name}\` | \`<${el.tag}>\` | ${keyCell(el) || "–"} |`
    ),
    "",
    ...(hooks.length > 0
      ? [
        "## Styling hooks",
        "",
        "Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.",
        "",
        ...hooks,
        ""
      ]
      : []),
    ...(attributes.length > 0
      ? [
        "## Attributes",
        "",
        "Set them with `.attr`, like `Slider(h).attr(\"min\", \"0\")`; a boolean attribute is on when present: `.attr(\"disabled\", \"\")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).",
        "",
        "| Element | Attribute | Type | Default | What it does |",
        "| --- | --- | --- | --- | --- |",
        ...attributes,
        ""
      ]
      : []),
    ...(usedBy.length > 0
      ? [
        "## Example",
        "",
        `In the ui-effect-sdk repository: ${
          usedBy.map((e) => `\`example/src/${e.file}\``).join(", ")
        }.`,
        ""
      ]
      : [])
  ].join("\n")
}

const entries = [...byEntry.entries()]

rmSync(docsDir, { recursive: true, force: true })

mkdirSync(docsDir, { recursive: true })

for (const [entry, elements] of entries) {
  writeFileSync(join(docsDir, `${entry}.md`), entryDoc(entry, elements))
}

writeFileSync(
  join(docsDir, "README.md"),
  [
    ...frontmatter(
      "Components",
      `All ${entries.length} ui-sdk components as Effect UI bindings, generated from ui-sdk's manifest.`
    ),
    "# Components",
    "",
    `<!-- Generated from @ui-sdk/web@${version} custom-elements.json by scripts/generate.ts. Do not edit. -->`,
    "",
    `All ${entries.length} \`@ui-sdk/web\` entries. A key with a type is typed for you; a key written \`(schema, …)\` takes a Schema that decodes its value (see [Controlling state](../controlling-state.md)).`,
    "",
    "| Component | What it does | Controlled by the Model |",
    "| --- | --- | --- |",
    ...entries.map(([entry, elements]) => {
      const keyed = elements.map((el) => keyCell(el)).filter((c) => c !== "")
        .join("<br>")

      return `| [${titleOf(entry)}](${entry}.md) | ${
        firstSentence(elements.find((el) => !isPart(el)))
      } | ${keyed || "–"} |`
    }),
    ""
  ].join("\n")
)
