// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/collapsible" and import "@ui-sdk/web/tabs"
import { Icon } from "@/registry/new-york/lib/icon"
import { RotateCwIcon } from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import { CodeBlockContent } from "@/registry/new-york/ui/code-block"
import {
  Collapsible,
  SandboxRun,
  SandboxRunContent,
  SandboxRunHeader
} from "@/registry/new-york/ui/sandbox-run"
import {
  Tabs,
  TabsContent,
  TabsElement,
  TabsList,
  TabsTrigger
} from "@/registry/new-york/ui/tabs"
import { Effect, Schema, Stream } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const code = `heights = [1.4, 2.6, 3.9, 3.1, 1.8]
hours = [6, 8, 10, 12, 14]

best = max(zip(heights, hours))
print(f"Read {len(heights)} heights")
for height, hour in zip(heights, hours):
    print(f"{hour:02}:00  {'#' * round(height * 4)} {height} m")
print(f"High tide at {best[1]}:00")`

const output = [
  "$ python tides.py",
  "Read 5 heights",
  "06:00  ###### 1.4 m",
  "08:00  ########## 2.6 m",
  "10:00  ################ 3.9 m",
  "12:00  ############ 3.1 m",
  "14:00  ####### 1.8 m",
  "High tide at 10:00"
]

const SandboxRunDemoMessage = UiSchema.TaggedEnum({
  ToggledRun: { open: Schema.Boolean },
  ChoseTab: { tab: Schema.NullOr(Schema.String) },
  ClickedRun: {},
  Printed: { lines: Schema.Number }
})

const Run = Command.make(
  "SandboxRunDemo.Run",
  { stream: true, mode: "switch" },
  () =>
    Stream.range(1, output.length).pipe(
      Stream.mapEffect((lines) =>
        Effect.sleep(400).pipe(
          Effect.as(SandboxRunDemoMessage.Printed({ lines }))
        )
      )
    )
)

export const SandboxRunDemo = Html.component({
  name: "SandboxRunDemo",
  model: Schema.Struct({
    open: Schema.Boolean,
    tab: Schema.NullOr(Schema.String),
    /** How many lines have printed: fewer than there are while it runs. */
    lines: Schema.Number
  }),
  message: SandboxRunDemoMessage
}).make({
  init: () => ({ open: true, tab: "code", lines: output.length }),
  update: {
    ToggledRun: ($, { open }) => $.evolve({ open: () => open }),
    ChoseTab: ($, { tab }) => $.evolve({ tab: () => tab }),
    // The console is what a run fills, so it comes forward.
    ClickedRun: ($) =>
      $.evolve({ tab: () => "console", lines: () => 0 }).run(Run.make()),
    Printed: ($, { lines }) => $.evolve({ lines: () => lines })
  },
  view: (h, model) =>
    SandboxRun(h, { class: "max-w-lg" })
      .pipe(
        Collapsible.open(
          model.open,
          (open) => SandboxRunDemoMessage.ToggledRun({ open })
        )
      )
      .children(
        SandboxRunHeader(h, {
          title: "tides.py",
          state: model.lines < output.length ? "running" : "completed"
        }),
        SandboxRunContent(h).children(
          Tabs(h, { class: "gap-0" })
            .pipe(
              TabsElement.value(
                model.tab,
                (tab) => SandboxRunDemoMessage.ChoseTab({ tab })
              )
            )
            .children(
              h.div.class(
                "bg-muted/50 flex items-center justify-between border-b px-2 pt-1"
              ).children(
                TabsList(h, { variant: "line" }).attr("aria-label", "tides.py")
                  .children(
                    TabsTrigger(h, { value: "code" }, "Code"),
                    TabsTrigger(h, { value: "console" }, "Console")
                  ),
                Button(h, { variant: "ghost", size: "icon-sm" })
                  .attr("aria-label", "Run again")
                  .on("click", SandboxRunDemoMessage.ClickedRun())
                  .children(Icon(h, RotateCwIcon))
              ),
              TabsContent(h, { value: "code" }).children(
                CodeBlockContent(h, {
                  text: code,
                  lineNumbers: true,
                  label: "tides.py",
                  class: "h-56 text-xs"
                })
              ),
              TabsContent(h, { value: "console" }).children(
                CodeBlockContent(h, {
                  text: output.slice(0, model.lines).join("\n"),
                  highlight: false,
                  label: "Console",
                  class: "h-56 text-xs"
                })
              )
            )
        )
      )
})
