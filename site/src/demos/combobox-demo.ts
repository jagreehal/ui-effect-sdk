import { Icon } from "#site/lib/icon"
import { CheckIcon, ChevronDownIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger
} from "ui-effect-sdk/combobox"

export const entries = ["combobox"]

const frameworks = [
  { value: "next", label: "Next.js" },
  { value: "sveltekit", label: "SvelteKit" },
  { value: "nuxt", label: "Nuxt" },
  { value: "remix", label: "Remix" },
  { value: "astro", label: "Astro" },
  { value: "solidstart", label: "SolidStart" }
]

const Framework = Schema.NullOr(Schema.String)

const Message = UiSchema.TaggedEnum({
  ChoseFramework: { framework: Framework, source: Schema.String },
  ToggledOpen: { open: Schema.Boolean }
})

export const Demo = Html.component({
  name: "ComboboxDemo",
  model: Schema.Struct({
    framework: Framework,
    open: Schema.Boolean,
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ framework: "astro", open: false, source: "none yet" }),
  update: {
    ChoseFramework: ($, { framework, source }) =>
      $.evolve({ framework: () => framework, source: () => source }),
    ToggledOpen: ($, { open }) => $.evolve({ open: () => open })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Combobox(h)
        .pipe(
          Combobox.value(
            Framework,
            model.framework,
            (framework, { source }) =>
              Message.ChoseFramework({ framework, source })
          ),
          Combobox.open(model.open, (open) => Message.ToggledOpen({ open }))
        )
        .children(
          h.div.attr("data-slot", "stack").children(
            ComboboxLabel(h)("Framework"),
            h.div.attr("data-slot", "row").children(
              ComboboxInput(h)(
                h.input.attr("placeholder", "Select a framework")
              ),
              ComboboxTrigger(h)(
                h.button
                  .attr("type", "button")
                  .attr("aria-label", "Show frameworks")
                  .children(Icon(h, ChevronDownIcon))
              )
            )
          ),
          ComboboxContent(h)(
            ComboboxEmpty(h)("No frameworks found."),
            ComboboxList(h)(
              ...frameworks.map((framework) =>
                ComboboxItem(h)
                  .attr("value", framework.value)
                  .attr("label", framework.label)
                  .children(
                    framework.label,
                    ComboboxItemIndicator(h)(Icon(h, CheckIcon))
                  )
              )
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.framework ?? "none"}, ${
          model.open ? "open" : "closed"
        }, last change from ${model.source}`
      )
    )
})
