/// <reference types="vite/client" />
/* oxlint-disable anti-slop/no-runtime-typeof, anti-slop/require-safety-comment-for-type-assertion, anti-slop/no-unknown-parameters, anti-slop/no-chained-type-assertions, anti-slop/no-unknown-returns, anti-slop/no-unsafe-dictionary-type, typescript/no-unsafe-type-assertion -- the harness binds whichever element and key a case names, so its values are untyped by design; the spec checks them in the browser */
// The contract harness: example/e2e/contract.spec.ts mounts one element at a
// time, bound to a Model whose update refuses, accepts or rewrites each change.
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/accordion"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/alert-dialog"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/autocomplete"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/calendar"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/carousel"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/checkbox"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/collapsible"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/color-picker"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/combobox"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/command"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/date-input"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/date-picker"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/dialog"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/drawer"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/file-input"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/hover-card"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/image-cropper"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/input"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/listbox"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/menu"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/navigation-menu"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/number-input"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/otp-input"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/pagination"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/password-input"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/popover"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/radio"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/rating"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/resizable"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/segmented-control"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/select"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/slider"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/stepper"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/switch"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/tabs"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/textarea"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/time-input"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/toggle"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/token-input"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/tooltip"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/tree"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/trigger-menu"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/waterfall"
// oxlint-disable-next-line import/no-unassigned-import -- registers the elements
import "@ui-sdk/web/field"
import { createAgent } from "@ui-sdk/web/agent"
import { Effect, Layer, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"

/** What the spec mounts: one controlled key of one element. */
export interface Mount {
  readonly tag: string
  readonly key: string
  readonly html: string
  readonly initial: unknown
  readonly rewrite: unknown
  readonly mode: "refuse" | "accept" | "rewrite"
  /** Binds the value with `.text`, like `Autocomplete.text`, not `.value`. */
  readonly nestedText?: boolean | undefined
  /** Properties set on the element once it mounts, like a list's `items`. */
  readonly props?: object | undefined
}

// A loose view of a builder: the harness binds whatever element a case names.
interface Builder {
  attr(name: string, value: string): Builder
  children(...children: ReadonlyArray<unknown>): Builder
  pipe(f: (self: Builder) => Builder): Builder
}

type Combinator = (
  ...args: ReadonlyArray<unknown>
) => (self: Builder) => Builder

interface Binding {
  (h: unknown): Builder
  readonly [key: string]: unknown
}

const bindings: Record<string, Record<string, unknown>> = import.meta.glob(
  "../../src/generated/*.ts",
  { eager: true }
)

const pascal = (tag: string): string =>
  tag.replace(/^ui-/, "").split("-").map((word) =>
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join("")

const bindingOf = (tag: string): Binding => {
  for (const module of Object.values(bindings)) {
    const found = module[pascal(tag)]

    if (typeof found === "function") {
      return found as Binding
    }
  }

  throw new Error(`no binding for <${tag}>`)
}

const parts = new Map<string, (h: unknown) => Builder>()

const partOf = (tag: string): (h: unknown) => Builder => {
  const known = parts.get(tag)

  if (known !== undefined) {
    return known
  }

  const part = Html.customElement({ tag }) as unknown as (h: unknown) => Builder

  parts.set(tag, part)

  return part
}

const voids = new Set(["input", "textarea", "img", "br", "hr"])

const Model = Schema.Struct({
  value: Schema.Unknown,
  requested: Schema.Unknown,
  changes: Schema.Number
})

const Message = UiSchema.TaggedEnum({ Requested: { value: Schema.Unknown } })

const textFields = new Set(["ui-input", "ui-password-input", "ui-textarea"])

interface Context {
  readonly config: Mount
  /** The element the harness binds; the rest are plain parts. */
  readonly subject: Element | null
  readonly h: unknown
  readonly value: unknown
  /** A nested text field's native input, and how it renders with the Model's value. */
  readonly field?: { readonly node: Element; readonly view: unknown }
}

const onChange = (requested: unknown) => Message.Requested({ value: requested })

const withAttrs = (node: Element, el: Builder): Builder =>
  node.getAttributeNames().reduce(
    (b, name) => b.attr(name, node.getAttribute(name) ?? ""),
    el
  )

const renderAll = (
  context: Context,
  nodes: Iterable<ChildNode>
): Array<unknown> =>
  [...nodes].flatMap((node) => {
    const rendered = node === context.field?.node
      ? context.field.view
      : render(context, node)

    return rendered === undefined ? [] : [rendered]
  })

// A text field's value is written to its native control, through `.text`.
const renderTextField = (context: Context, node: Element): Builder => {
  const native = node.querySelector("input, textarea")

  const binding = bindingOf(node.localName) as unknown as {
    text(h: unknown, field: unknown): Builder
  }

  return withAttrs(
    node,
    binding.text(context.h, {
      input: native === null ? undefined : renderAll(context, [native])[0],
      value: context.value,
      onChange,
      children: renderAll(
        context,
        [...node.childNodes].filter((child) => child !== native)
      )
    })
  )
}

// The same, for a native control inside a part.
const renderNestedTextField = (context: Context, node: Element): Builder => {
  const native = node.querySelector("input")

  const binding = bindingOf(node.localName) as unknown as {
    text(h: unknown, field: unknown): Builder
  }

  if (native === null) {
    throw new Error(`<${node.localName}> needs an <input> in its case`)
  }

  return withAttrs(
    node,
    binding.text(context.h, {
      input: renderAll(context, [native])[0],
      value: context.value,
      onChange,
      children: (view: unknown) =>
        renderAll(
          { ...context, field: { node: native, view } },
          node.childNodes
        )
    })
  )
}

const renderSubject = (context: Context, node: Element): Builder => {
  if (context.config.nestedText === true) {
    return renderNestedTextField(context, node)
  }

  if (textFields.has(node.localName) && context.config.key === "value") {
    return renderTextField(context, node)
  }

  const binding = bindingOf(node.localName)

  const combinator = binding[context.config.key] as Combinator & {
    readonly as?: unknown
  }

  // A typed key takes (value, onChange); an untyped one a Schema first.
  const bound = typeof combinator.as === "function"
    ? combinator(context.value, onChange)
    : combinator(Schema.Unknown, context.value, onChange)

  return withAttrs(node, binding(context.h)).pipe(bound).children(
    ...renderAll(context, node.childNodes)
  )
}

const render = (context: Context, node: ChildNode): unknown => {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent?.trim() ?? ""

    return text === "" ? undefined : text
  }

  if (!(node instanceof Element)) {
    return undefined
  }

  if (node === context.subject) {
    return renderSubject(context, node)
  }

  const tag = node.localName
  const tags = context.h as Record<string, Builder>

  const el = withAttrs(
    node,
    tag.startsWith("ui-") ? partOf(tag)(context.h) : tags[tag]
  )

  return voids.has(tag)
    ? el
    : el.children(...renderAll(context, node.childNodes))
}

const view =
  (config: Mount, root: Element) =>
  (
    h: unknown,
    value: unknown
  ): Array<unknown> =>
    renderAll(
      {
        config,
        subject: root.querySelector(config.tag) ?? root.firstElementChild,
        h,
        value
      },
      root.childNodes
    )

// What `update` does with a requested value, by the mode the spec mounted.
const decide = (config: Mount, current: unknown, requested: unknown) => {
  if (config.mode === "refuse") {
    return current
  }

  return config.mode === "accept" ? requested : config.rewrite
}

const mount = (config: Mount) => {
  const parsed = new DOMParser().parseFromString(config.html, "text/html").body
  const draw = view(config, parsed)

  const Contract = Html.component({
    name: "Contract",
    model: Model,
    message: Message
  }).make({
    init: () => ({ value: config.initial, requested: undefined, changes: 0 }),
    update: {
      Requested: ($, { value }) =>
        $.evolve({
          requested: () => value,
          changes: (n) => n + 1,
          value: () => decide(config, $.model.value, value)
        })
    },
    view: (h, model) =>
      h.main.children(
        ...(draw(h, model.value) as unknown as ReadonlyArray<never>),
        h.output.children(JSON.stringify(plain(model)))
      )
  })

  const root = document.querySelector("#root")

  if (root === null) {
    throw new Error("contract.html has no #root")
  }

  Layer.launch(BrowserHost.mount(Contract, {}, root)).pipe(Effect.runFork)

  const props = Object.entries(config.props ?? {})

  if (props.length > 0) {
    // The element is in the page once the first render has run.
    requestAnimationFrame(() => {
      Object.assign(document.querySelector(config.tag) ?? {}, config.props)
    })
  }
}

// Files compare by name and size; everything else as JSON.
const plain = (value: unknown): unknown =>
  value === undefined ? null : JSON.parse(
    JSON.stringify(
      value,
      (_key, v: unknown) =>
        v instanceof File ? { name: v.name, size: v.size } : v
    )
  )

// What the spec reads back: the Model, and what the element shows.
const read = (tag: string, key: string) => {
  const el = document.querySelector(tag) as unknown as Record<string, unknown>

  const native = textFields.has(tag)
    ? document.querySelector(`${tag} input, ${tag} textarea`)
    : null

  const model: unknown = JSON.parse(
    document.querySelector("output")?.textContent ?? "{}"
  )

  return {
    model,
    element: plain(el[key]),
    native: native instanceof HTMLInputElement ||
        native instanceof HTMLTextAreaElement
      ? native.value
      : undefined
  }
}

const agent = createAgent()

// What the agent's snapshot shows for `key` of the element it names `label`.
const snapshot = (label: string, key: string) => {
  const found = plain(
    agent.snapshot().find((c) => c.label?.toLowerCase() === label.toLowerCase())
  ) as Record<string, unknown> | null

  return found !== null && key in found
    ? { shown: true, value: found[key] }
    : { shown: false, value: undefined }
}

Object.assign(globalThis, { agent, contract: { mount, read, snapshot } })
