// Register the elements once, at your app's entry point: import "@ui-sdk/web/accordion"
import {
  Accordion,
  Agent,
  AgentContent,
  AgentHeader,
  AgentInstructions,
  AgentOutput,
  AgentTool,
  AgentTools,
  AgentToolsLabel
} from "@/registry/new-york/ui/agent"
import { Button } from "@/registry/new-york/ui/button"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const tools = [
  {
    name: "find_berth",
    description: "Find a free berth for a boat",
    schema: `{
  "type": "object",
  "properties": {
    "length": { "type": "number", "description": "In metres" },
    "arrives": { "type": "string", "format": "date" }
  },
  "required": ["length", "arrives"]
}`
  },
  {
    name: "read_tides",
    description: "Read the tide table for a day",
    schema: `{
  "type": "object",
  "properties": {
    "day": { "type": "string", "format": "date" }
  },
  "required": ["day"]
}`
  }
]

const names = tools.map(({ name }) => name)

const AgentDemoMessage = UiSchema.TaggedEnum({
  ToggledTools: { open: Schema.Array(Schema.String) },
  ClickedToggleAll: {}
})

export const AgentDemo = Html.component({
  name: "AgentDemo",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: AgentDemoMessage
}).make({
  init: () => ({ open: [] }),
  update: {
    ToggledTools: ($, { open }) => $.evolve({ open: () => open }),
    ClickedToggleAll: ($) =>
      $.evolve({ open: (open) => open.length === names.length ? [] : names })
  },
  view: (h, model) =>
    Agent(h, { class: "max-w-lg" }).children(
      AgentHeader(h, { name: "Harbour desk", model: "fjord-4" }),
      AgentContent(h).children(
        AgentInstructions(
          h,
          "You answer skippers at a small marina. Check the tides before you offer a berth, and give times in the marina's own zone."
        ),
        h.div.children(
          AgentToolsLabel(h).children(
            "Tools",
            Button(h, { variant: "ghost", size: "xs", class: "min-w-22" })
              .on("click", AgentDemoMessage.ClickedToggleAll())
              .children(
                model.open.length === names.length
                  ? "Collapse all"
                  : "Expand all"
              )
          ),
          AgentTools(h)
            .pipe(
              Accordion.value(
                model.open,
                (open) => AgentDemoMessage.ToggledTools({ open })
              )
            )
            .children(tools.map((tool) => AgentTool(h, tool)))
        ),
        AgentOutput(
          h,
          "interface BerthOffer {\n  berth: string\n  from: string\n  pricePerNight: number\n}"
        )
      )
    )
})
