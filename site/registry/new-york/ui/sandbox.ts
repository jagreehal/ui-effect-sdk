import { cn } from "@/registry/new-york/lib/utils"
import { CodeEditor } from "@/registry/new-york/ui/code-editor"
import {
  Tabs,
  TabsContent,
  TabsElement,
  TabsList,
  TabsTrigger
} from "@/registry/new-york/ui/tabs"
import type { PageReport } from "@/registry/new-york/ui/web-preview"
import {
  addLine,
  ConsoleLine,
  PreviewConsole,
  PreviewFrame
} from "@/registry/new-york/ui/web-preview"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

export const SandboxFile = Schema.Struct({
  name: Schema.String,
  code: Schema.String
})

type SandboxFile = typeof SandboxFile.Type

// Escapes `</style>` in a string, so the tag ends at its own.
const styled = (code: string) =>
  `<style>${code.replaceAll(/<\/(?=style)/gi, String.raw`<\/`)}</style>`

// A `src` rather than the tag's content keeps `defer` and `type="module"`.
// Half an emoji, cut by an edit, becomes a replacement character.
const source = (code: string) =>
  `data:text/javascript,${
    encodeURIComponent(code.replaceAll(/\p{Surrogate}/gu, "\uFFFD"))
  }`

/**
 * One page from the files: `index.html`, with each stylesheet and script it
 * links to by name put in its place.
 */
export const buildPage = (files: ReadonlyArray<SandboxFile>): string => {
  const codeOf = (path: string) => {
    const name = path.replace(/^\.\//, "")

    return files.find((file) => file.name === name)?.code
  }

  return (codeOf("index.html") ?? "")
    .replaceAll(
      /<link\b[^>]*\bhref=(["'])([^"']+)\1[^>]*>/g,
      (tag, _quote, path: string) => {
        const code = codeOf(path)

        return code === undefined ? tag : styled(code)
      }
    )
    .replaceAll(
      /<script\b[^>]*\bsrc=(["'])([^"']+)\1[^>]*>\s*<\/script>/g,
      (tag, quote: string, path: string) => {
        const code = codeOf(path)

        return code === undefined ? tag : tag.replace(
          `src=${quote}${path}${quote}`,
          `src="${source(code)}"`
        )
      }
    )
}

const SandboxMessage = UiSchema.TaggedEnum({
  ChoseTab: { tab: Schema.NullOr(Schema.String) },
  ChoseFile: { name: Schema.NullOr(Schema.String) },
  ChangedCode: { name: Schema.String, code: Schema.String },
  StartedPage: {},
  Logged: { level: ConsoleLine.fields.level, text: Schema.String },
  PressedLink: { path: Schema.String }
})

const reported = (report: PageReport) => {
  switch (report.type) {
    case "started":
      return SandboxMessage.StartedPage()
    case "link":
      return SandboxMessage.PressedLink({ path: report.path })
    case "console":
      return SandboxMessage.Logged({ level: report.level, text: report.text })
  }
}

/**
 * HTML, CSS and JavaScript to edit, with a live preview and its console.
 * Edits run when the Preview or the Console opens:
 *
 * `Sandbox(h, { key: "sandbox", props: { files: [{ name: "index.html", code: "<h1>Hi</h1>" }] } })`
 *
 * Register its elements once: `import "@ui-sdk/web/tabs"`.
 */
export const Sandbox = Html.component({
  name: "Sandbox",
  props: Schema.Struct({
    /** What it starts with. `index.html` is the page. */
    files: Schema.Array(SandboxFile),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    files: Schema.Array(SandboxFile),
    file: Schema.NullOr(Schema.String),
    tab: Schema.NullOr(Schema.String),
    /** The files the preview is running: older than `files` after an edit. */
    ran: Schema.Array(SandboxFile),
    run: Schema.Number,
    lines: Schema.Array(ConsoleLine)
  }),
  message: SandboxMessage
}).make({
  init: ($) => ({
    files: $.props.files,
    file: $.props.files[0]?.name ?? null,
    tab: "code",
    ran: $.props.files,
    run: 0,
    lines: []
  }),
  update: {
    ChoseTab: ($, { tab }) =>
      tab === "code" || $.model.ran === $.model.files
        ? $.evolve({ tab: () => tab })
        : $.evolve({
          tab: () => tab,
          ran: () => $.model.files,
          run: (run) => run + 1,
          lines: () => []
        }),
    ChoseFile: ($, { name }) => $.evolve({ file: () => name }),
    ChangedCode: ($, { code, name }) =>
      $.evolve({
        files: (files) =>
          files.map((file) => file.name === name ? { name, code } : file)
      }),
    // A page can reload itself, and a moved frame loads again.
    StartedPage: ($) => $.evolve({ lines: () => [] }),
    Logged: ($, { level, text }) =>
      $.evolve({ lines: (lines) => addLine(lines, { level, text }) }),
    // Refused: there's one page here.
    PressedLink: ($, { path }) =>
      $.evolve({
        lines: (lines) =>
          addLine(lines, {
            level: "warn",
            text: `This sandbox has one page, so ${path} didn't open.`
          })
      })
  },
  view: (h, model) =>
    Tabs(h, {
      class: cn(
        "bg-card text-card-foreground h-104 gap-0 overflow-hidden rounded-xl border",
        h.props.class
      )
    })
      .pipe(
        TabsElement.value(
          model.tab,
          (tab) => SandboxMessage.ChoseTab({ tab })
        )
      )
      .children(
        h.div.class("bg-muted/50 border-b px-2 pt-1").children(
          TabsList(h, { variant: "line" }).attr("aria-label", "Sandbox")
            .children(
              TabsTrigger(h, { value: "code" }, "Code"),
              TabsTrigger(h, { value: "preview" }, "Preview"),
              TabsTrigger(
                h,
                { value: "console" },
                "Console",
                h.span.class("text-muted-foreground tabular-nums").children(
                  String(model.lines.length)
                )
              )
            )
        ),
        TabsContent(h, { value: "code", class: "min-h-0 rounded-none" })
          .children(
            Tabs(h, { class: "h-full gap-0" })
              .pipe(
                TabsElement.value(
                  model.file,
                  (name) => SandboxMessage.ChoseFile({ name })
                )
              )
              .children(
                h.div.class("border-b px-2 pt-1").children(
                  TabsList(h, { variant: "line" }).attr("aria-label", "Files")
                    .children(
                      model.files.map(({ name }) =>
                        TabsTrigger(
                          h,
                          { value: name, class: "font-mono text-xs" },
                          name
                        ).key(name)
                      )
                    )
                ),
                model.files.map(({ code, name }) =>
                  TabsContent(h, {
                    value: name,
                    class: "min-h-0 rounded-none"
                  }).key(name).children(
                    CodeEditor(h, {
                      key: name,
                      props: {
                        value: code,
                        label: name,
                        class: "h-full rounded-none border-0"
                      },
                      onEmit: {
                        Changed: ({ value }) =>
                          SandboxMessage.ChangedCode({ name, code: value })
                      }
                    })
                  )
                )
              )
          ),
        // Kept while hidden, so the page goes on running and logging.
        TabsContent(h, { value: "preview", class: "min-h-0 rounded-none" })
          .attr("keep-mounted", "")
          .children(
            PreviewFrame(h, {
              html: buildPage(model.ran),
              run: model.run,
              title: "Preview",
              class: "h-full",
              onReport: reported
            })
          ),
        TabsContent(h, { value: "console", class: "min-h-0 rounded-none" })
          .children(
            PreviewConsole(h, { lines: model.lines, class: "h-full" })
          )
      )
})
