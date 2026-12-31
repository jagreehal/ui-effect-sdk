import { Icon } from "@/registry/new-york/lib/icon"
import { ChevronDownIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import {
  Accordion as AccordionElement,
  AccordionHeader,
  AccordionItem as AccordionItemElement,
  AccordionPanel,
  AccordionTrigger as AccordionTriggerElement
} from "ui-effect-sdk/accordion"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * Sections that open and close. The Model holds the open ones' values, always as an array:
 * `Accordion(h).pipe(AccordionElement.value(model.open, (open) => Message.ToggledSection({ open })))`.
 * One opens at a time unless `.attr("multiple", "")` lets more.
 * Register its elements once: `import "@ui-sdk/web/accordion"`.
 */
export const Accordion = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  AccordionElement(h).class(cn("block w-full", options.class))

export { AccordionElement }

/** One section: `AccordionItem(h).attr("value", "fees").children(AccordionTrigger(h, "Fees"), AccordionContent(h).children(...))`. */
export const AccordionItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  AccordionItemElement(h).class(
    cn("block not-last:border-b", options.class)
  )

/** The heading that opens it, an `h3`, with its chevron. */
export const AccordionTrigger = <Msg>(
  h: Html.H<Msg>,
  ...children: View.Children<Msg, never>
) =>
  AccordionHeader(h).class("block").children(
    h.h3.children(
      AccordionTriggerElement(h)(
        h.button
          .class(
            "group/accordion focus-visible:ring-ring/50 flex w-full items-start justify-between gap-4 rounded-lg py-2.5 text-start text-sm font-medium outline-none hover:underline focus-visible:ring-3 data-disabled:pointer-events-none data-disabled:opacity-50"
          )
          .attr("type", "button")
          .children(
            ...children,
            Icon(h, ChevronDownIcon, {
              class:
                "text-muted-foreground size-4 shrink-0 translate-y-0.5 transition-transform duration-200 group-data-open/accordion:rotate-180 motion-reduce:transition-none"
            })
          )
      )
    )
  )

/** What the section shows, growing from its heading. */
export const AccordionContent = <Msg>(
  h: Html.H<Msg>,
  ...children: View.Children<Msg, never>
) =>
  AccordionPanel(h).class(
    "block h-(--accordion-panel-height) overflow-hidden text-sm transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none not-[:defined]:hidden [&[hidden]]:hidden"
  ).children(h.div.class("pb-3").children(...children))
