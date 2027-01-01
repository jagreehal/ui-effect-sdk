import { Icon } from "@/registry/new-york/lib/icon"
import { BotIcon, ChevronDownIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Badge } from "@/registry/new-york/ui/badge"
import { CodeBlock, CodeBlockContent } from "@/registry/new-york/ui/code-block"
import type { Html } from "effect/ui/html"
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger
} from "ui-effect-sdk/accordion"

interface ClassOption {
  readonly class?: string | undefined
}

/** An agent's setup: `Agent(h).children(AgentHeader(h, { name: "Harbour master" }), AgentContent(h).children(...))`. */
export const Agent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.section.class(
    cn(
      "bg-card text-card-foreground flex w-full min-w-0 flex-col rounded-xl border text-sm wrap-anywhere",
      options.class
    )
  )

/** The agent's name, and the model it runs on. */
export const AgentHeader = <Msg>(
  h: Html.H<Msg>,
  options: { readonly name: string; readonly model?: string | undefined }
) =>
  h.header.class("flex min-w-0 items-center gap-2 px-3 pt-3").children(
    Icon(h, BotIcon, { class: "text-muted-foreground size-4 shrink-0" }),
    h.h3.class("truncate font-medium").children(options.name),
    options.model !== undefined &&
      Badge(h, { variant: "secondary", class: "font-mono font-normal" })
        .children(options.model)
  )

export const AgentContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("flex min-w-0 flex-col gap-4 p-4 pt-3", options.class))

const label = "text-muted-foreground mb-2 font-medium"

/** The system prompt: `AgentInstructions(h, "Answer from the harbour's own records.")`. */
export const AgentInstructions = <Msg>(h: Html.H<Msg>, text: string) =>
  h.div.children(
    h.p.class(label).children("Instructions"),
    h.p.class(
      "bg-muted/50 text-muted-foreground rounded-md p-3 leading-relaxed whitespace-pre-wrap"
    ).children(text)
  )

/** `Accordion.value` binds the open tools. Register its elements once: `import "@ui-sdk/web/accordion"`. */
export { Accordion }

/** The tools it can call, each opening onto its input: `AgentTools(h).pipe(Accordion.value(model.open, (open) => Message.ToggledTools({ open }))).children(AgentTool(h, ...))`. */
export const AgentTools = <Msg>(h: Html.H<Msg>) =>
  Accordion(h)
    .attrs({ role: "group", "aria-label": "Tools", multiple: "" })
    .class("block divide-y rounded-md border")

/** One tool. `schema` is its input, as JSON. */
export const AgentTool = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly name: string
    readonly description: string
    readonly schema: string
  }
) =>
  AccordionItem(h).key(options.name).attr("value", options.name)
    .class("block")
    .children(
      AccordionHeader(h).class("contents").children(
        h.h4.children(
          AccordionTrigger(h).class("contents").children(
            h.button
              .class(
                "group/agent-tool hover:bg-muted/50 focus-visible:ring-ring/50 flex w-full items-center justify-between gap-3 rounded-md px-3 py-2.5 text-start font-medium outline-none focus-visible:ring-3 focus-visible:ring-inset"
              )
              .attr("type", "button")
              .children(
                options.description,
                Icon(h, ChevronDownIcon, {
                  class:
                    "text-muted-foreground size-4 shrink-0 transition-transform group-aria-expanded/agent-tool:rotate-180 motion-reduce:transition-none"
                })
              )
          )
        )
      ),
      AccordionPanel(h).class(
        "block px-3 pb-3 not-[:defined]:hidden [&[hidden]]:hidden"
      ).children(
        CodeBlock(h, { size: "sm" }).children(
          CodeBlockContent(h, {
            text: options.schema,
            label: `Input of ${options.name}`,
            class: "max-h-56"
          })
        )
      )
    )

/** What it returns: `AgentOutput(h, "interface Answer { ... }")`. */
export const AgentOutput = <Msg>(h: Html.H<Msg>, schema: string) =>
  h.div.class("min-w-0").children(
    h.p.class(label).children("Output schema"),
    CodeBlock(h, { size: "sm" }).children(
      CodeBlockContent(h, { text: schema, label: "Output schema" })
    )
  )

/** The heading over the tools, with a control at its end. */
export const AgentToolsLabel = <Msg>(h: Html.H<Msg>) =>
  h.div.class(cn(label, "flex min-h-7 items-center justify-between"))
