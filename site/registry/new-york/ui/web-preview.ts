import { Icon } from "@/registry/new-york/lib/icon"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronDownIcon,
  CircleAlertIcon,
  RotateCwIcon,
  TriangleAlertIcon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/registry/new-york/ui/collapsible"
import { inputClass } from "@/registry/new-york/ui/input"
import { Effect, Option, Queue, Schema, Stream } from "effect"
import { Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Level = Schema.Literals(["log", "warn", "error"])

/** What a previewed page tells its frame: that it started, a console line, or a link pressed. */
const PageReport = Schema.Union([
  Schema.Struct({ type: Schema.Literal("started") }),
  Schema.Struct({
    type: Schema.Literal("console"),
    level: Level,
    text: Schema.String
  }),
  Schema.Struct({ type: Schema.Literal("link"), path: Schema.String })
])

export type PageReport = typeof PageReport.Type

const decodeReport = Schema.decodeUnknownOption(PageReport)

// Runs in the page, before its own scripts. A link would load this site's
// pages into the frame, so the page scrolls to an `#id` itself and asks for
// any other.
const bridge = `<script>(() => {
  const send = (report) => parent.postMessage(report, "*")
  send({ type: "started" })
  const show = (value) => {
    if (typeof value === "string") return value
    if (value instanceof Error) return String(value)
    try { return JSON.stringify(value) ?? String(value) } catch { return String(value) }
  }
  const tell = (level, values) => send({ type: "console", level, text: values.map(show).join(" ").slice(0, 2000) })
  for (const [name, level] of [["log", "log"], ["info", "log"], ["debug", "log"], ["warn", "warn"], ["error", "error"]])
    console[name] = (...values) => tell(level, values)
  addEventListener("error", (event) => tell("error", [event.message]))
  addEventListener("unhandledrejection", (event) => tell("error", ["Uncaught (in promise)", event.reason]))
  addEventListener("click", (event) => {
    const href = event.target.closest?.("a[href]")?.getAttribute("href")
    if (event.defaultPrevented || href == null || /^\\s*javascript:/i.test(href)) return
    event.preventDefault()
    if (!href.startsWith("#")) send({ type: "link", path: href })
    else if (href === "#" || href === "#top") scrollTo(0, 0)
    else document.getElementById(href.slice(1))?.scrollIntoView()
  })
})()</script>`

// Half an emoji, cut by an edit, becomes a replacement character.
const pageUrl = (html: string) =>
  `data:text/html;charset=utf-8,${
    encodeURIComponent(html.replaceAll(/\p{Surrogate}/gu, "\uFFFD"))
  }`

// The page is set here, so its scripts run once something listens, with server
// rendering too.
const LoadPage = Mount.makeStream(
  "WebPreview.LoadPage",
  { args: { html: Schema.String } },
  (node: HTMLIFrameElement, { html }) =>
    Stream.callback<PageReport>(Effect.fnUntraced(function*(queue) {
      const view = node.ownerDocument.defaultView

      const listen = (event: MessageEvent<unknown>) => {
        // Only this frame's own page may speak for it.
        if (event.source === null || event.source !== node.contentWindow) {
          return
        }

        const report = decodeReport(event.data)

        if (Option.isSome(report)) {
          Queue.offerUnsafe(queue, report.value)
        }
      }

      yield* Effect.acquireRelease(
        Effect.sync(() => view?.addEventListener("message", listen)),
        () => Effect.sync(() => view?.removeEventListener("message", listen))
      )

      // A `data:` address keeps this page's own address, and any token in it,
      // private. The doctype goes first, for standards mode.
      node.referrerPolicy = "no-referrer"
      node.src = pageUrl(
        `<!doctype html>${bridge}${html.replace(/^\s*<!doctype[^>]*>/i, "")}`
      )
    }))
)

/**
 * A page in a sandboxed frame: its scripts run, but it has no access to this
 * site's cookies, storage or document. Its console lines and pressed links
 * come back as reports. Each `run` loads it afresh:
 *
 * `PreviewFrame(h, { html, run: model.run, title: "Preview", onReport: (report) => Message.ReportedPage({ report }) })`
 */
export const PreviewFrame = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly html: string
    readonly run: number
    readonly title: string
    readonly onReport: (report: PageReport) => Msg
    readonly class?: string | undefined
  }
) =>
  h.iframe
    // A new frame for each run, so a reload adds nothing to the tab's history.
    .key(String(options.run))
    .class(
      cn(
        "block w-full border-0 bg-white scheme-light dark:bg-neutral-950 dark:scheme-dark",
        options.class
      )
    )
    .attrs({
      sandbox: "allow-scripts",
      title: options.title
    })
    .onMount(
      LoadPage({ html: options.html }).pipe(
        Mount.map((report) => options.onReport(report))
      )
    )

export const ConsoleLine = Schema.Struct({
  id: Schema.Number,
  level: Level,
  text: Schema.String
})

export type ConsoleLine = typeof ConsoleLine.Type

const LINES = 200

/** The longest line or link kept: a page can post any string. */
const LENGTH = 2000

/** The console with one more line, keeping the last 200: a page can log without end. */
export const addLine = (
  lines: ReadonlyArray<ConsoleLine>,
  line: Omit<ConsoleLine, "id">
): ReadonlyArray<ConsoleLine> => [
  ...lines.slice(1 - LINES),
  {
    level: line.level,
    text: line.text.slice(0, LENGTH),
    id: (lines.at(-1)?.id ?? 0) + 1
  }
]

const levels = {
  log: { class: "", icon: undefined, word: "" },
  warn: {
    class: "text-amber-700 dark:text-amber-400",
    icon: TriangleAlertIcon,
    word: "Warning: "
  },
  error: {
    class: "text-destructive",
    icon: CircleAlertIcon,
    word: "Error: "
  }
} as const

/** A page's console lines. */
export const PreviewConsole = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly lines: ReadonlyArray<ConsoleLine>
    readonly class?: string | undefined
  }
) =>
  h.div
    .class(
      cn(
        "focus-visible:ring-ring/50 overflow-auto px-3 py-2 font-mono text-xs leading-relaxed outline-none focus-visible:ring-3 focus-visible:ring-inset",
        options.class
      )
    )
    .attrs({ role: "log", "aria-label": "Console", tabindex: "0", dir: "ltr" })
    .children(
      options.lines.length === 0
        ? h.p.class("text-muted-foreground").children("Nothing logged yet.")
        : options.lines.map(({ id, level, text }) => {
          const look = levels[level]

          return h.p.key(String(id)).class(cn("flex gap-1.5", look.class))
            .children(
              look.icon !== undefined &&
                Icon(h, look.icon, { class: "mt-0.5 size-3.5 shrink-0" }),
              h.span.class("min-w-0 whitespace-pre-wrap wrap-anywhere")
                .children(
                  look.word !== "" &&
                    h.span.class("sr-only").children(look.word),
                  text
                )
            )
        })
    )

const WebPreviewMessage = UiSchema.TaggedEnum({
  TypedAddress: { address: Schema.String },
  SubmittedAddress: {},
  PressedEscape: {},
  ClickedBack: {},
  ClickedForward: {},
  ClickedReload: {},
  ReportedPage: { report: PageReport },
  ToggledConsole: { open: Schema.Boolean }
})

/** The path an address names, or `undefined` when it's on another site. */
const pathOf = (address: string, origin: string) => {
  const text = address.trim()

  if (text.startsWith("/")) {
    return text
  }

  if (text === origin) {
    return "/"
  }

  return text.startsWith(`${origin}/`) ? text.slice(origin.length) : undefined
}

/** The path a link on the page at `from` leads to, unless it leaves `origin`. */
const linkPath = (href: string, origin: string, from: string) => {
  const link = href.slice(0, LENGTH)

  if (!URL.canParse(link, `${origin}${from}`)) {
    return undefined
  }

  const url = new URL(link, `${origin}${from}`)

  return url.origin === new URL(origin).origin &&
      // `blob:` and `//` addresses have an origin but no path of ours.
      /^\/(?!\/)/.test(url.pathname)
    ? `${url.pathname}${url.search}${url.hash}`
    : undefined
}

const locate = (address: string) =>
  new URL(`http://page/${address.replace(/^\//, "")}`)

/**
 * The page at a path. `/café` and `/caf%C3%A9` are one page, and a query or
 * fragment opens the page without it, unless `pages` has one for that query.
 */
export const pageAt = (
  pages: Readonly<Record<string, string>>,
  path: string
) => {
  const { pathname, search } = locate(path)
  const all = Object.entries(pages)

  const find = (address: string) =>
    all.find(([key]) => {
      const page = locate(key)

      return page.pathname + page.search === address
    })?.[1]

  return find(pathname + search) ?? find(pathname)
}

/**
 * A small browser for pages an agent built. `pages` holds each path's HTML,
 * which runs in a sandboxed frame. A link to a heading on another page opens
 * that page at its top.
 *
 * `WebPreview(h, { key: "site", props: { origin: "http://localhost:3000", pages: { "/": "<h1>Hello</h1>" } } })`
 *
 * Register its elements once: `import "@ui-sdk/web/collapsible"`.
 */
export const WebPreview = Html.component({
  name: "WebPreview",
  props: Schema.Struct({
    origin: Schema.String,
    pages: Schema.Record(Schema.String, Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    history: Schema.Array(Schema.String),
    /** Which of `history` is open. */
    at: Schema.Number,
    /** What's typed in the address field, or `null` while it shows the open page. */
    draft: Schema.NullOr(Schema.String),
    refused: Schema.Boolean,
    /** Counts loads, so each gets a frame of its own. */
    run: Schema.Number,
    lines: Schema.Array(ConsoleLine),
    console: Schema.Boolean
  }),
  message: WebPreviewMessage
}).make({
  init: () => ({
    history: ["/"],
    at: 0,
    draft: null,
    refused: false,
    run: 0,
    lines: [],
    console: false
  }),
  update: ($, message) => {
    const { at, draft, history } = $.model

    // Every load starts a new frame and an empty console.
    const load = (paths: ReadonlyArray<string>, index: number) =>
      $.evolve({
        history: () => paths,
        at: () => index,
        draft: () => null,
        refused: () => false,
        run: (run) => run + 1,
        lines: () => []
      })

    const visit = (path: string) => {
      if (path === history[at]) {
        return load(history, at)
      }

      const paths = [...history.slice(0, at + 1), path].slice(-LINES)

      return load(paths, paths.length - 1)
    }

    const log = (line: Omit<ConsoleLine, "id">) =>
      $.evolve({ lines: (lines) => addLine(lines, line) })

    const follow = (href: string) => {
      const { origin } = $.props
      const path = linkPath(href, origin, history[at] ?? "/")

      return path === undefined
        ? log({
          level: "warn",
          text: `Only pages of ${origin} open here, so ${href} didn't open.`
        })
        : visit(path)
    }

    return WebPreviewMessage.match(message, {
      TypedAddress: ({ address }) =>
        $.evolve({ draft: () => address, refused: () => false }),
      SubmittedAddress: () => {
        const path = draft === null
          ? history[at]
          : pathOf(draft, $.props.origin)

        // Refused: only the agent's own pages open here.
        return path === undefined
          ? $.evolve({ refused: () => true })
          : visit(path)
      },
      PressedEscape: () =>
        $.evolve({ draft: () => null, refused: () => false }),
      ClickedBack: () => at === 0 ? $.model : load(history, at - 1),
      ClickedForward: () =>
        at === history.length - 1 ? $.model : load(history, at + 1),
      ClickedReload: () => load(history, at),
      ReportedPage: ({ report }) => {
        switch (report.type) {
          // A page can reload itself, and a moved frame loads again.
          case "started":
            return $.evolve({ lines: () => [] })
          case "link":
            return follow(report.path)
          case "console":
            return log({ level: report.level, text: report.text })
        }
      },
      ToggledConsole: ({ open }) => $.evolve({ console: () => open })
    })
  },
  view: (h, model) => {
    const { origin, pages } = h.props
    const path = model.history[model.at] ?? "/"

    const button = (
      label: string,
      icon: typeof ArrowLeftIcon,
      message: typeof WebPreviewMessage.Type
    ) =>
      Button(h, {
        variant: "ghost",
        size: "icon",
        class: "text-muted-foreground"
      })
        .attrs({ "aria-label": label, title: label })
        .on("click", message)
        .children(Icon(h, icon, { class: "size-4 rtl:-scale-x-100" }))

    return h.section
      .class(
        cn(
          "bg-card text-card-foreground flex h-96 w-full min-w-0 flex-col overflow-hidden rounded-xl border text-sm",
          h.props.class
        )
      )
      .attr("aria-label", "Web preview")
      .children(
        h.div.class("bg-muted/50 flex items-center gap-1 border-b p-2")
          .children(
            button("Back", ArrowLeftIcon, WebPreviewMessage.ClickedBack())
              .disabled(model.at === 0),
            button(
              "Forward",
              ArrowRightIcon,
              WebPreviewMessage.ClickedForward()
            ).disabled(model.at === model.history.length - 1),
            button("Reload", RotateCwIcon, WebPreviewMessage.ClickedReload()),
            h.form
              .class("ms-1 min-w-0 flex-1")
              .on("submit", WebPreviewMessage.SubmittedAddress())
              .children(
                h.input
                  .class(inputClass)
                  .attrs({
                    "aria-label": "Address",
                    "aria-invalid": model.refused ? "true" : undefined,
                    dir: "ltr",
                    spellcheck: "false",
                    autocapitalize: "none"
                  })
                  .value(model.draft ?? `${origin}${path}`)
                  .on(
                    "input",
                    ({ value }) =>
                      WebPreviewMessage.TypedAddress({ address: value })
                  )
                  .on(
                    "keydown",
                    ({ key }) =>
                      key === "Escape"
                        ? WebPreviewMessage.PressedEscape()
                        : undefined
                  )
              )
          ),
        h.p
          .class("text-destructive border-b px-3 py-2 empty:sr-only")
          .attr("role", "status")
          .children(
            model.refused && `Only pages of ${origin} open here.`
          ),
        PreviewFrame(h, {
          html: pageAt(pages, path) ??
            "<style>body{font:15px/1.5 system-ui;padding:24px}</style><h1>Not found</h1><p>The agent built no page at this address.</p>",
          run: model.run,
          title: `Preview of ${path}`,
          class: "min-h-0 flex-1",
          onReport: (report) => WebPreviewMessage.ReportedPage({ report })
        }),
        Collapsible(h)
          .class("bg-muted/50 block border-t")
          .pipe(
            Collapsible.open(
              model.console,
              (open) => WebPreviewMessage.ToggledConsole({ open })
            )
          )
          .children(
            CollapsibleTrigger(h)(
              h.button
                .class(
                  "group/console focus-visible:ring-ring/50 flex w-full items-center gap-2 px-3 py-2 outline-none focus-visible:ring-3 focus-visible:ring-inset"
                )
                .attr("type", "button")
                .children(
                  "Console",
                  h.span.class("text-muted-foreground me-auto tabular-nums")
                    .children(String(model.lines.length)),
                  Icon(h, ChevronDownIcon, {
                    class:
                      "text-muted-foreground size-4 rotate-180 transition-transform group-aria-expanded/console:rotate-0 motion-reduce:transition-none"
                  })
                )
            ),
            CollapsibleContent(h).children(
              PreviewConsole(h, { lines: model.lines, class: "max-h-32 pt-0" })
            )
          )
      )
  }
})
